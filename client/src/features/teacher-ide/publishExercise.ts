import { pythonRunner } from '../../lib/python-runner/pythonRunner'
import { socket } from '../../lib/socket'
import type { CodeFile, ExercisePrepareReply } from '../../types'

const PUBLISH_TIMEOUT_MS = 10_000

export interface PublishedExercise {
  title: string
  hints: string[]
  /** false si no se ha podido calcular la salida esperada (sin IA) */
  autoChecked: boolean
}

/**
 * Envía el ejercicio a la clase: la IA prepara título, pistas y una versión corregida;
 * la versión corregida se ejecuta aquí para saber qué salida tiene que conseguir el alumno.
 */
export async function publishExercise(room: string, files: CodeFile[]): Promise<PublishedExercise> {
  const prepared = await prepareExercise(files)
  const expectedOutput = prepared.solutionFiles ? await runSolution(prepared.solutionFiles) : null
  await socket.timeout(PUBLISH_TIMEOUT_MS).emitWithAck('exercise:publish', {
    room,
    title: prepared.title,
    files,
    hints: prepared.hints,
    expectedOutput,
  })
  return { title: prepared.title, hints: prepared.hints, autoChecked: expectedOutput !== null }
}

async function prepareExercise(files: CodeFile[]): Promise<ExercisePrepareReply> {
  const response = await fetch('/api/teacher/exercise/prepare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ files }),
  })
  if (!response.ok) throw new Error(`No se ha podido preparar el ejercicio (${response.status})`)
  return response.json() as Promise<ExercisePrepareReply>
}

async function runSolution(files: CodeFile[]): Promise<string> {
  const entry = files.some((file) => file.name === 'main.py') ? 'main.py' : (files[0]?.name ?? '')
  let stdout = ''
  const outcome = await pythonRunner.run(files, entry, { onStdout: (text) => (stdout += text), onStderr: () => {} })
  if (outcome.status !== 'ok') {
    throw new Error('La versión corregida que ha generado la IA no se ejecuta bien. Vuelve a intentarlo.')
  }
  return stdout
}
