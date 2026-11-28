// Protocolo de mensajes entre el hilo principal y el worker de Pyodide.
import type { CodeFile } from '../useWorkspace'

export interface RunError {
  /** Traceback limpio (solo frames de los ficheros del alumno). */
  text: string
  type: string
}

export type WorkerRequest =
  | { type: 'load' }
  | { type: 'run'; files: CodeFile[]; entry: string }

export type WorkerResponse =
  | { type: 'ready' }
  /** El runtime ya está cargado y el programa empieza (aquí arranca el timeout). */
  | { type: 'started' }
  | { type: 'stdout'; text: string }
  | { type: 'stderr'; text: string }
  | { type: 'done'; error: RunError | null }
  | { type: 'crash'; message: string }
