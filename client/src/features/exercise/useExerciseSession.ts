import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { AttemptResult, CodeFile, Exercise, LeaderboardRow } from '../../types'
import { fetchRoomExercise } from './fetchRoomExercise'

const ATTEMPT_TIMEOUT_MS = 5000

export interface ExerciseSession {
  exercise: Exercise | null
  /** Ya ha resuelto el ejercicio actual: no puede volver a enviarlo y espera al profesor */
  solved: boolean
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
  const [solved, setSolved] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [finalLeaderboard, setFinalLeaderboard] = useState<LeaderboardRow[] | null>(null)

  useEffect(() => {
    let cancelled = false
    const applyExercise = (next: Exercise, alreadySolved: boolean) => {
      if (cancelled) return
      setExercise(next)
      setSolved(alreadySolved)
      setFinalLeaderboard(null)
      onFilesAssigned(next.files)
    }
    // Un ejercicio nuevo del profesor siempre empieza sin resolver
    const onAssigned = (next: Exercise) => applyExercise(next, false)
    const showLeaderboard = ({ rows }: { rows: LeaderboardRow[] }) => setFinalLeaderboard(rows)

    socket.on('exercise:assigned', onAssigned)
    socket.on('leaderboard:show', showLeaderboard)
    socket.emit('student:join', { room, name })
    fetchRoomExercise(room, name)
      .then((loaded) => applyExercise(loaded, loaded.solved))
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
      socket.off('exercise:assigned', onAssigned)
      socket.off('leaderboard:show', showLeaderboard)
    }
  }, [room, name, onFilesAssigned])

  const submitAttempt = async (files: CodeFile[], output: string, failed: boolean) => {
    if (!exercise || solved) return null
    try {
      const result = await socket
        .timeout(ATTEMPT_TIMEOUT_MS)
        .emitWithAck('exercise:attempt', { exerciseId: exercise.id, files, output, failed })
      if (result.success) setSolved(true)
      return result
    } catch {
      // Sin respuesta del servidor: el alumno puede seguir trabajando, solo no se corrige
      return null
    }
  }

  return { exercise, solved, loadError, finalLeaderboard, closeLeaderboard: () => setFinalLeaderboard(null), submitAttempt }
}
