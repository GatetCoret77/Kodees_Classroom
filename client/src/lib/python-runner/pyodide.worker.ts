// Ejecuta Python en el navegador con Pyodide, dentro de un Web Worker para que
// un bucle infinito no congele la interfaz (el hilo principal puede matar el worker).
import type { RunError, WorkerRequest, WorkerResponse } from './messages'

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
const WORKDIR = '/home/pyodide'

interface Pyodide {
  runPython(code: string): unknown
  setStdout(options: { batched: (text: string) => void }): void
  setStderr(options: { batched: (text: string) => void }): void
  setStdin(options: { stdin: () => string | null }): void
  FS: { writeFile(path: string, data: string): void }
  globals: { get(name: string): (...args: unknown[]) => unknown }
}

// Envuelve la ejecución para recargar los módulos del alumno en cada ejecución
// y devolver un traceback limpio, sin los frames internos de runpy/Pyodide.
const RUNNER_SOURCE = `
import json, runpy, sys, traceback

WORKDIR = "${WORKDIR}"

def _run_student_program(entry):
    for name, module in list(sys.modules.items()):
        if (getattr(module, "__file__", "") or "").startswith(WORKDIR):
            del sys.modules[name]
    if WORKDIR not in sys.path:
        sys.path.insert(0, WORKDIR)
    try:
        runpy.run_path(f"{WORKDIR}/{entry}", run_name="__main__")
        return None
    except SystemExit:
        return None
    except BaseException as exc:
        frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename.startswith(WORKDIR)]
        lines = ["Traceback (most recent call last):\\n", *traceback.format_list(frames)] if frames else []
        lines += traceback.format_exception_only(type(exc), exc)
        return json.dumps({
            "text": "".join(lines).replace(WORKDIR + "/", ""),
            "type": type(exc).__name__,
        })
`

let pyodidePromise: Promise<Pyodide> | null = null

function post(message: WorkerResponse): void {
  ;(self as unknown as { postMessage(m: WorkerResponse): void }).postMessage(message)
}

async function loadRuntime(): Promise<Pyodide> {
  const module = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`)
  const pyodide: Pyodide = await module.loadPyodide({ indexURL: PYODIDE_URL })
  pyodide.setStdout({ batched: (text) => post({ type: 'stdout', text: `${text}\n` }) })
  pyodide.setStderr({ batched: (text) => post({ type: 'stderr', text: `${text}\n` }) })
  pyodide.setStdin({
    stdin: () => {
      post({ type: 'stderr', text: 'input() encara no està disponible en aquest IDE.\n' })
      return null
    },
  })
  pyodide.runPython(RUNNER_SOURCE)
  return pyodide
}

function getRuntime(): Promise<Pyodide> {
  pyodidePromise ??= loadRuntime()
  return pyodidePromise
}

async function runProgram(request: Extract<WorkerRequest, { type: 'run' }>): Promise<void> {
  const pyodide = await getRuntime()
  for (const file of request.files) {
    pyodide.FS.writeFile(`${WORKDIR}/${file.name}`, file.content)
  }
  post({ type: 'started' })
  const result = pyodide.globals.get('_run_student_program')(request.entry)
  const error = typeof result === 'string' ? (JSON.parse(result) as RunError) : null
  post({ type: 'done', error })
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  try {
    if (event.data.type === 'load') {
      await getRuntime()
      post({ type: 'ready' })
    } else {
      await runProgram(event.data)
    }
  } catch (err) {
    post({ type: 'crash', message: err instanceof Error ? err.message : String(err) })
  }
}
