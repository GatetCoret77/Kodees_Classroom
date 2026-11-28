import { authHeaders } from '../../lib/authToken'
import type { CodeFile, ExercisePrepareReply, QuizProblemPayload, TestCase, TestCasesReply, TestInput } from '../../types'
import { computeTestCases } from './verifyExercise'

export interface PreparedProblem extends QuizProblemPayload {
  /** false si no se ha podido calcular la salida esperada (sin IA) */
  autoChecked: boolean
}

/**
 * Prepara un problema para la clase: la IA escribe título, pistas y una versión corregida, que se
 * ejecuta aquí para saber qué salida tiene que conseguir el alumno. También pide pruebas con casos
 * límite; si algún error no hace fallar ninguna, el problema no se puede guardar.
 * Es lo lento (IA), por eso se hace al editar el test y no en directo delante de la clase.
 */
export async function prepareClassExercise(files: CodeFile[]): Promise<PreparedProblem> {
  const prepared = await requestPreparation(files)
  const testCases: TestCase[] = prepared.solutionFiles
    ? await computeTestCases(files, prepared.solutionFiles, await requestExtraTests(prepared.solutionFiles))
    : []
  return {
    title: prepared.title,
    files,
    hints: prepared.hints,
    expectedOutput: testCases[0]?.expectedOutput ?? null,
    testCases,
    autoChecked: testCases.length > 0,
  }
}

async function requestPreparation(files: CodeFile[]): Promise<ExercisePrepareReply> {
  const response = await fetch('/api/teacher/exercise/prepare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ files }),
  })
  if (!response.ok) throw new Error(`No se ha podido preparar el ejercicio (${response.status})`)
  return response.json() as Promise<ExercisePrepareReply>
}

async function requestExtraTests(solutionFiles: CodeFile[]): Promise<TestInput[]> {
  const response = await fetch('/api/teacher/exercise/tests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ files: solutionFiles }),
  })
  if (!response.ok) throw new Error(`No se han podido crear las pruebas (${response.status})`)
  return ((await response.json()) as TestCasesReply).tests
}
