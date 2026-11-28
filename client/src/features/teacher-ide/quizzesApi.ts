import { authHeaders } from '../../lib/authToken'
import type { Quiz, QuizProblemPayload, QuizSummary } from '../../types'

const BASE = '/api/teacher/quizzes'

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: body === undefined ? undefined : JSON.stringify(body),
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
