import { authHeaders } from '../../lib/authToken'
import { socket } from '../../lib/socket'
import type { CodeFile, ExercisePrepareReply, TestCase, TestCasesReply, TestInput } from '../../types'
import { computeTestCases } from './verifyExercise'

const PUBLISH_TIMEOUT_MS = 10_000

export interface PublishedExercise {
  title: string
  hints: string[]
  /** false si no se ha podido calcular la salida esperada (sin IA) */
  autoChecked: boolean
  testNames: string[]
}

/**
 * Envía el ejercicio a la clase: la IA prepara título, pistas y una versión corregida;
 * la versión corregida se ejecuta aquí para saber qué salida tiene que conseguir el alumno.
 * También se piden pruebas con casos límite; si algún error no hace fallar ninguna, no se envía.
 */
export async function publishExercise(room: string, files: CodeFile[]): Promise<PublishedExercise> {
  const prepared = await prepareExercise(files)
  const testCases: TestCase[] = prepared.solutionFiles
    ? await computeTestCases(files, prepared.solutionFiles, await requestExtraTests(prepared.solutionFiles))
    : []
  const published = await socket.timeout(PUBLISH_TIMEOUT_MS).emitWithAck('exercise:publish', {
    room,
    title: prepared.title,
    files,
    hints: prepared.hints,
    expectedOutput: testCases[0]?.expectedOutput ?? null,
    testCases,
  })
  if (published.error) throw new Error(published.error)
  return {
    title: prepared.title,
    hints: prepared.hints,
    autoChecked: testCases.length > 0,
    testNames: testCases.map((testCase) => testCase.name),
  }
}

async function prepareExercise(files: CodeFile[]): Promise<ExercisePrepareReply> {
  const response = await fetch('/api/teacher/exercise/prepare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ files }),
  })
  if (!response.ok) throw new Error(`No s'ha pogut preparar l'exercici (${response.status})`)
  return response.json() as Promise<ExercisePrepareReply>
}

async function requestExtraTests(solutionFiles: CodeFile[]): Promise<TestInput[]> {
  const response = await fetch('/api/teacher/exercise/tests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ files: solutionFiles }),
  })
  if (!response.ok) throw new Error(`No s'han pogut crear les proves (${response.status})`)
  return ((await response.json()) as TestCasesReply).tests
}
