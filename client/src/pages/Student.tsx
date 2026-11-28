import { useSearchParams } from 'react-router-dom'
import FinalLeaderboard from '../features/exercise/components/FinalLeaderboard'
import WaitingForTeacher from '../features/exercise/components/WaitingForTeacher'
import { useExerciseSession } from '../features/exercise/useExerciseSession'
import Ide, { type CheckFeedback, type FinishedRun } from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import TutorPanel from '../features/tutor/components/TutorPanel'

const SOLVED: CheckFeedback = {
  verdict: 'solved',
  message: "✓ Correcte! El programa ja està corregit del tot: has resolt l'exercici.",
}
const NOT_SOLVED: CheckFeedback = {
  verdict: 'not-solved',
  message: "✗ Encara no està corregit del tot: la sortida no és l'esperada. Continua provant!",
}
const NOT_CHECKABLE: CheckFeedback = {
  verdict: 'unavailable',
  message: 'Aquest exercici no es pot comprovar automàticament. Pregunta-ho al professor.',
}
const SERVER_UNREACHABLE: CheckFeedback = {
  verdict: 'unavailable',
  message: "No s'ha pogut contactar amb el servidor. Torna-ho a provar d'aquí a una estona.",
}

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const workspace = useWorkspace([])
  const session = useExerciseSession(room, name, workspace.replaceFiles)

  const checkSubmission = async (run: FinishedRun): Promise<CheckFeedback> => {
    const result = await session.submitAttempt(run.files, run.stdout, run.failed)
    if (!result) return SERVER_UNREACHABLE
    if (!result.checked) return NOT_CHECKABLE
    return result.success ? SOLVED : NOT_SOLVED
  }

  return (
    <>
      <Ide
        workspace={workspace}
        onCheck={checkSubmission}
        solved={session.solved}
        editorOverlay={session.solved && <WaitingForTeacher />}
        renderSidePanel={(controls) => (
          <TutorPanel
            exerciseId={session.exercise?.id ?? null}
            hints={session.exercise?.hints ?? []}
            solved={session.solved}
            {...controls}
          />
        )}
      />
      {session.loadError && (
        <p role="alert" className="fixed left-1/2 top-3 z-40 -translate-x-1/2 rounded-md bg-ide-error px-4 py-2 text-sm text-white shadow-lg">
          {session.loadError}
        </p>
      )}
      {session.finalLeaderboard && (
        <FinalLeaderboard rows={session.finalLeaderboard} studentName={name} onClose={session.closeLeaderboard} />
      )}
    </>
  )
}
