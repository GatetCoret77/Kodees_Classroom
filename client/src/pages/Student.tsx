import { useSearchParams } from 'react-router-dom'
import FinalLeaderboard from '../features/exercise/components/FinalLeaderboard'
import { useExerciseSession } from '../features/exercise/useExerciseSession'
import Ide, { type FinishedRun, type RunFeedback } from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import TutorPanel from '../features/tutor/components/TutorPanel'

const SOLVED_MESSAGE = "✓ Molt bé! La sortida és correcta: has resolt l'exercici."
const NOT_YET_MESSAGE = 'El programa encara no fa el que toca. Revisa la sortida i torna-ho a provar.'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const workspace = useWorkspace([])
  const session = useExerciseSession(room, name, workspace.replaceFiles)

  const checkRun = async (run: FinishedRun): Promise<RunFeedback | null> => {
    const result = await session.submitAttempt(run.files, run.stdout, run.failed)
    if (!result?.checked) return null
    return result.success ? { text: SOLVED_MESSAGE, tone: 'success' } : { text: NOT_YET_MESSAGE, tone: 'info' }
  }

  return (
    <>
      <Ide
        workspace={workspace}
        onRunFinished={checkRun}
        renderSidePanel={(controls) => (
          <TutorPanel exerciseId={session.exercise?.id ?? null} hints={session.exercise?.hints ?? []} {...controls} />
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
