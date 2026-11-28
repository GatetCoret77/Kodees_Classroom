import { useSearchParams } from 'react-router-dom'
import Ide from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import RoomChatPanel from '../features/room-chat/components/RoomChatPanel'
import TeacherPanel from '../features/teacher-ide/components/TeacherPanel'
import { useTeacherAssistant } from '../features/teacher-ide/useTeacherAssistant'
import type { CodeFile } from '../types'

const EMPTY_PROGRAM: CodeFile[] = [{ name: 'main.py', content: '' }]

/** IDE del profesor: prepara ejercicios con la IA, los envía a la clase y sigue la clasificación. */
export default function TeacherIde() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const workspace = useWorkspace(EMPTY_PROGRAM)
  const assistant = useTeacherAssistant(room, workspace.files, workspace.replaceFiles)
  const hasCode = workspace.files.some((file) => file.content.trim() !== '')

  return (
    <Ide
      workspace={workspace}
      errorMarkers={assistant.errorMarkers}
      renderLeftPanel={(controls) => (
        <RoomChatPanel room={room} name="Professor" role="teacher" {...controls} />
      )}
      renderSidePanel={(controls) => <TeacherPanel room={room} assistant={assistant} hasCode={hasCode} {...controls} />}
    />
  )
}
