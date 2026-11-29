import { authHeaders } from '../../lib/authToken'
import type { Quiz, QuizProblemPayload, QuizSummary } from '../../types'

const BASE = '/api/teacher/quizzes'
// Las operaciones de los tests son rápidas: si el servidor no contesta en este tiempo, es un error
const REQUEST_TIMEOUT_MS = 15_000

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers = { 'Content-Type': 'application/json', ...(await authHeaders()) }
  const response = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Error('El servidor no responde. Comprueba que está en marcha y vuelve a intentarlo.')
    }
    throw error
  })
  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as { detail?: unknown } | null
    throw new Error(typeof error?.detail === 'string' ? error.detail : `Error del servidor (${response.status})`)
  }
  return (await response.json()) as T
}

export const fetchQuizzes = () => request<QuizSummary[]>('GET', '')
export const createQuiz = (title: string) => request<Quiz>('POST', '', { title })
export const fetchQuiz = (quizId: string) => request<Quiz>('GET', `/${quizId}`)
export const renameQuiz = (quizId: string, title: string) => request<null>('PATCH', `/${quizId}`, { title })
export const deleteQuiz = (quizId: string) => request<null>('DELETE', `/${quizId}`)

export const addProblem = (quizId: string, problem: QuizProblemPayload) =>
  request<Quiz>('POST', `/${quizId}/problems`, problem)
export const updateProblem = (quizId: string, problemId: string, problem: QuizProblemPayload) =>
  request<Quiz>('PUT', `/${quizId}/problems/${problemId}`, problem)
export const deleteProblem = (quizId: string, problemId: string) =>
  request<Quiz>('DELETE', `/${quizId}/problems/${problemId}`)
export const reorderProblems = (quizId: string, problemIds: string[]) =>
  request<Quiz>('PUT', `/${quizId}/order`, { problemIds })
