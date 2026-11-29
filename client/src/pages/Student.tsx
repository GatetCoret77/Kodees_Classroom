import { useSearchParams } from 'react-router-dom'
import FinalLeaderboard from '../features/exercise/components/FinalLeaderboard'
import WaitingForTeacher from '../features/exercise/components/WaitingForTeacher'
import { useExerciseSession } from '../features/exercise/useExerciseSession'
import Ide from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import RoomChatPanel from '../features/room-chat/components/RoomChatPanel'
import TutorPanel from '../features/tutor/components/TutorPanel'
import Avatar from '../components/ui/Avatar'
import { getStudentAvatarLayers, parseStudentAvatar } from '../lib/studentProfiles'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const avatar = parseStudentAvatar(params.get('avatar'))
  const workspace = useWorkspace([])
  const session = useExerciseSession(room, name, avatar, workspace.replaceFiles)

  return (
    <>
      <Ide
        workspace={workspace}
        toolbarContent={avatar && (
          <div className="mr-3 flex items-center gap-2 text-sm font-semibold text-ide-text">
            <Avatar {...getStudentAvatarLayers(avatar)} alt="" className="size-8" />
            <span>{name}</span>
          </div>
        )}
        renderLeftPanel={(controls) => (
          <RoomChatPanel room={room} name={name} avatar={avatar} role="student" {...controls} />
        )}
        onCheck={session.check}
        solved={session.solved}
        editorOverlay={
          (session.waitingForExercise && <WaitingForTeacher firstExercise />) || (session.solved && <WaitingForTeacher />)
        }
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
