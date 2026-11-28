import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { AttemptResult, CodeFile, Exercise, LeaderboardRow } from '../../types'
import { fetchRoomExercise } from './fetchRoomExercise'

const ATTEMPT_TIMEOUT_MS = 5000

export interface ExerciseSession {
  exercise: Exercise | null
  loadError: string | null
  /** Clasificación final: solo llega cuando el profesor la enseña a la clase */
  finalLeaderboard: LeaderboardRow[] | null
  closeLeaderboard: () => void
  submitAttempt: (files: CodeFile[], output: string, failed: boolean) => Promise<AttemptResult | null>
}

/** Sesión del alumno en la sala: ejercicio actual, ejercicios nuevos del profesor y correcciones. */
export function useExerciseSession(
  room: string,
  name: string,
  onFilesAssigned: (files: CodeFile[]) => void,
): ExerciseSession {
  const [exercise, setExercise] = useState<Exercise | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [finalLeaderboard, setFinalLeaderboard] = useState<LeaderboardRow[] | null>(null)

  useEffect(() => {
    let cancelled = false
    const applyExercise = (next: Exercise) => {
      if (cancelled) return
      setExercise(next)
      setFinalLeaderboard(null)
      onFilesAssigned(next.files)
    }
    const showLeaderboard = ({ rows }: { rows: LeaderboardRow[] }) => setFinalLeaderboard(rows)

    socket.on('exercise:assigned', applyExercise)
    socket.on('leaderboard:show', showLeaderboard)
    socket.emit('student:join', { room, name })
    fetchRoomExercise(room)
      .then(applyExercise)
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
      socket.off('exercise:assigned', applyExercise)
      socket.off('leaderboard:show', showLeaderboard)
    }
  }, [room, name, onFilesAssigned])

  const submitAttempt = async (files: CodeFile[], output: string, failed: boolean) => {
    if (!exercise) return null
    try {
      return await socket.timeout(ATTEMPT_TIMEOUT_MS).emitWithAck('exercise:attempt', { exerciseId: exercise.id, files, output, failed })
    } catch {
      // Sin respuesta del servidor: el alumno puede seguir trabajando, solo no se corrige
      return null
    }
  }

  return { exercise, loadError, finalLeaderboard, closeLeaderboard: () => setFinalLeaderboard(null), submitAttempt }
}
