import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import Ide from '../features/ide/Ide'
import { useWorkspace } from '../features/ide/useWorkspace'
import AssistantPanel from '../features/teacher-ide/components/AssistantPanel'
import QuizProblemList from '../features/teacher-ide/components/QuizProblemList'
import SaveProblemBar from '../features/teacher-ide/components/SaveProblemBar'
import { EMPTY_PROGRAM, useQuizEditor } from '../features/teacher-ide/useQuizEditor'
import { useTeacherAssistant } from '../features/teacher-ide/useTeacherAssistant'
import type { CodeFile } from '../types'

/** Modo editar de un test: el IDE con los problemas a la izquierda y la IA a la derecha. */
export default function QuizEdit() {
  const { quizId = '' } = useParams()
  const workspace = useWorkspace(EMPTY_PROGRAM)
  const assistant = useTeacherAssistant(workspace.files, workspace.replaceFiles)
  const { replaceFiles } = workspace
  const { clearErrorMarkers } = assistant
  const loadProblem = useCallback(
    (files: CodeFile[]) => {
      replaceFiles(files)
      clearErrorMarkers()
    },
    [replaceFiles, clearErrorMarkers],
  )
  const editor = useQuizEditor(quizId, workspace.files, loadProblem, assistant.addNote)
  const hasCode = workspace.files.some((file) => file.content.trim() !== '')

  return (
    <Ide
      workspace={workspace}
      errorMarkers={assistant.errorMarkers}
      renderLeftPanel={(controls) => <QuizProblemList editor={editor} {...controls} />}
      renderSidePanel={(controls) => (
        <AssistantPanel
          assistant={assistant}
          footer={<SaveProblemBar editor={editor} disabled={!hasCode || assistant.waiting} />}
          {...controls}
        />
      )}
    />
  )
}
