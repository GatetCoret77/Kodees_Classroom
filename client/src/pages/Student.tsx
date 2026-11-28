import { useSearchParams } from 'react-router-dom'
import FinalLeaderboard from '../features/exercise/components/FinalLeaderboard'
import WaitingForTeacher from '../features/exercise/components/WaitingForTeacher'
import { useExerciseSession } from '../features/exercise/useExerciseSession'
import Ide from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import TutorPanel from '../features/tutor/components/TutorPanel'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const workspace = useWorkspace([])
  const session = useExerciseSession(room, name, workspace.replaceFiles)

  return (
    <>
      <Ide
        workspace={workspace}
        onCheck={session.check}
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
