import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { AttemptResult, CodeFile, Exercise, LeaderboardRow, StudentAvatar } from '../../types'
import { type CheckOutcome, buildCheckFeedback } from './checkFeedback'
import { fetchRoomExercise } from './fetchRoomExercise'
import { runExerciseTests } from './runExerciseTests'

const ATTEMPT_TIMEOUT_MS = 5000

export interface ExerciseSession {
  exercise: Exercise | null
  /** Ya ha entrado pero el profesor aún no ha enviado ningún ejercicio */
  waitingForExercise: boolean
  /** Ya ha resuelto el ejercicio actual: no puede volver a enviarlo y espera al profesor */
  solved: boolean
  loadError: string | null
  /** Clasificación final: solo llega cuando el profesor la enseña a la clase */
  finalLeaderboard: LeaderboardRow[] | null
  closeLeaderboard: () => void
  /** Ejecuta las pruebas, envía el intento y devuelve el mensaje para el alumno */
  check: (run: { files: CodeFile[]; stdout: string; failed: boolean }) => Promise<CheckOutcome>
}

/** Sesión del alumno en la sala: ejercicio actual, ejercicios nuevos del profesor y correcciones. */
export function useExerciseSession(
  room: string,
  name: string,
  avatar: StudentAvatar | null,
  onFilesAssigned: (files: CodeFile[]) => void,
): ExerciseSession {
  const [exercise, setExercise] = useState<Exercise | null>(null)
  const [loaded, setLoaded] = useState(false)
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
    socket.emit('student:join', { room, name, avatar })
    fetchRoomExercise(room, name)
      .then((current) => {
        // Sin ejercicio todavía: se queda esperando a exercise:assigned
        if (current) applyExercise(current, current.solved)
        if (!cancelled) setLoaded(true)
      })
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
      socket.off('exercise:assigned', onAssigned)
      socket.off('leaderboard:show', showLeaderboard)
    }
  }, [room, name, avatar, onFilesAssigned])

  const submitAttempt = async (files: CodeFile[], output: string, failed: boolean): Promise<AttemptResult | null> => {
    if (!exercise || solved) return null
    const testOutputs = await runExerciseTests(exercise.tests, files, { output, failed })
    try {
      const result = await socket
        .timeout(ATTEMPT_TIMEOUT_MS)
        .emitWithAck('exercise:attempt', { exerciseId: exercise.id, files, output, failed, testOutputs })
      if (result.success) setSolved(true)
      return result
    } catch {
      // Sin respuesta del servidor: el alumno puede seguir trabajando, solo no se corrige
      return null
    }
  }

  const check = async (run: { files: CodeFile[]; stdout: string; failed: boolean }) =>
    buildCheckFeedback(await submitAttempt(run.files, run.stdout, run.failed))

  return {
    exercise,
    waitingForExercise: loaded && exercise === null,
    solved,
    loadError,
    finalLeaderboard,
    closeLeaderboard: () => setFinalLeaderboard(null),
    check,
  }
}
