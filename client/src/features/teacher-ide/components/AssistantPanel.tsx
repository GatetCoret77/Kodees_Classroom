import { MessageSquare } from 'lucide-react'
import type { ReactNode } from 'react'
import type { TeacherAssistant } from '../useTeacherAssistant'
import AssistantChat from './AssistantChat'

interface AssistantPanelProps {
  assistant: TeacherAssistant
  footer?: ReactNode
  minimized: boolean
  onToggleMinimized: () => void
}

/** Panel lateral del modo editar: el chat con la IA para crear y revisar problemas. */
export default function AssistantPanel({ assistant, footer, minimized, onToggleMinimized }: AssistantPanelProps) {
  if (minimized) {
    return (
      <aside className="h-full bg-ide-panel">
        <button
          type="button"
          onClick={onToggleMinimized}
          aria-label="Abrir el asistente"
          title="Abrir el asistente"
          className="flex h-full w-full items-start justify-center pt-3 text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          <MessageSquare aria-hidden="true" className="size-5" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full flex-col bg-ide-panel">
      <header className="flex h-9 shrink-0 items-center justify-between border-b border-ide-border pl-3 pr-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-ide-text">Asistente IA</span>
        <button
          type="button"
          onClick={onToggleMinimized}
          aria-label="Minimizar el asistente"
          title="Minimizar"
          className="flex h-6 w-6 items-center justify-center rounded text-base leading-none text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          —
        </button>
      </header>
      <AssistantChat assistant={assistant} footer={footer} />
    </aside>
  )
}
