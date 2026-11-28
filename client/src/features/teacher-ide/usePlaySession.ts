import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { Quiz, QuizProblem } from '../../types'
import { fetchQuiz } from './quizzesApi'

const SEND_TIMEOUT_MS = 10_000

export interface PlaySession {
  quiz: Quiz | null
  error: string | null
  /** Problemas ya enviados en esta sesión, en orden */
  sentIds: string[]
  currentId: string | null
  /** El siguiente problema del test que todavía no se ha enviado */
  next: QuizProblem | null
  sending: boolean
  send: (problemId: string) => Promise<void>
}

/** Modo jugar: el profesor envía los problemas guardados del test a la sala, a su ritmo. */
export function usePlaySession(quizId: string, room: string): PlaySession {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sentIds, setSentIds] = useState<string[]>([])
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchQuiz(quizId)
      .then((loaded) => !cancelled && setQuiz(loaded))
      .catch((loadError: Error) => !cancelled && setError(loadError.message))
    return () => {
      cancelled = true
    }
  }, [quizId])

  const send = async (problemId: string) => {
    setSending(true)
    setError(null)
    try {
      const result = await socket.timeout(SEND_TIMEOUT_MS).emitWithAck('quiz:send-problem', { room, quizId, problemId })
      if (result.error) throw new Error(result.error)
      setSentIds((current) => [...current.filter((id) => id !== problemId), problemId])
    } catch (sendError) {
      setError((sendError as Error).message)
    } finally {
      setSending(false)
    }
  }

  const next = quiz?.problems.find((problem) => !sentIds.includes(problem.id)) ?? null
  return { quiz, error, sentIds, currentId: sentIds.at(-1) ?? null, next, sending, send }
}
