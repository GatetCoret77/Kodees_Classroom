import Ide from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import AssistantChat from '../features/teacher-assistant/components/AssistantChat'
import { useTeacherAssistant } from '../features/teacher-assistant/useTeacherAssistant'
import type { CodeFile } from '../types'

const EMPTY_PROGRAM: CodeFile[] = [{ name: 'main.py', content: '' }]

/** IDE del profesor: el mismo editor que el alumno, con un chat de IA para preparar ejercicios. */
export default function TeacherIde() {
  const workspace = useWorkspace(EMPTY_PROGRAM)
  const assistant = useTeacherAssistant(workspace.files, workspace.replaceFiles)

  return (
    <Ide
      workspace={workspace}
      errorMarkers={assistant.errorMarkers}
      renderSidePanel={(controls) => <AssistantChat assistant={assistant} {...controls} />}
    />
  )
}
