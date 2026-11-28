import type { CodeFile } from '../useWorkspace'
import type { RunError, WorkerRequest, WorkerResponse } from './messages'

export type RunStatus = 'ok' | 'error' | 'timeout' | 'stopped' | 'crash'

export interface RunOutcome {
  status: RunStatus
  error: RunError | null
}

export interface RunOutput {
  onStdout: (text: string) => void
  onStderr: (text: string) => void
}

const DEFAULT_TIMEOUT_MS = 10_000

interface ActiveRun {
  output: RunOutput
  resolve: (outcome: RunOutcome) => void
  timeoutMs: number
  timer: ReturnType<typeof setTimeout> | null
}

/**
 * Gestiona el worker de Pyodide. Solo hay una ejecución a la vez.
 * Para parar un programa (timeout o botón Stop) se mata el worker y se crea uno nuevo.
 */
class PythonRunner {
  private worker: Worker | null = null
  private activeRun: ActiveRun | null = null
  private ready = false

  /** Empieza a descargar Pyodide en segundo plano para que la primera ejecución sea rápida. */
  warmUp(): void {
    this.send({ type: 'load' })
  }

  /** true cuando Pyodide ya está descargado y listo para ejecutar al instante. */
  get isReady(): boolean {
    return this.ready
  }

  run(files: CodeFile[], entry: string, output: RunOutput, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<RunOutcome> {
    if (this.activeRun) this.stop()
    return new Promise((resolve) => {
      // El timeout empieza con el mensaje 'started': la descarga de Pyodide no cuenta.
      this.activeRun = { output, resolve, timeoutMs, timer: null }
      this.send({ type: 'run', files, entry })
    })
  }

  stop(): void {
    this.finish({ status: 'stopped', error: null }, true)
  }

  private send(message: WorkerRequest): void {
    this.ensureWorker().postMessage(message)
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.handleMessage(event.data)
    }
    return this.worker
  }

  private handleMessage(message: WorkerResponse): void {
    if (message.type === 'ready') this.ready = true
    const run = this.activeRun
    if (!run) return
    switch (message.type) {
      case 'started':
        this.ready = true
        run.timer = setTimeout(() => this.finish({ status: 'timeout', error: null }, true), run.timeoutMs)
        break
      case 'stdout':
        run.output.onStdout(message.text)
        break
      case 'stderr':
        run.output.onStderr(message.text)
        break
      case 'done':
        this.finish({ status: message.error ? 'error' : 'ok', error: message.error }, false)
        break
      case 'crash':
        run.output.onStderr(`${message.message}\n`)
        this.finish({ status: 'crash', error: null }, true)
        break
    }
  }

  private finish(outcome: RunOutcome, killWorker: boolean): void {
    const run = this.activeRun
    if (!run) return
    if (run.timer) clearTimeout(run.timer)
    this.activeRun = null
    if (killWorker) {
      this.worker?.terminate()
      this.worker = null
      this.ready = false
      this.warmUp()
    }
    run.resolve(outcome)
  }
}

export const pythonRunner = new PythonRunner()
