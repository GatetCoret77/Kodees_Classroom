import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRoomStudents } from '../../../hooks/useRoomStudents'
import type { TeacherAssistant } from '../useTeacherAssistant'
import AssistantChat from './AssistantChat'
import Leaderboard from './Leaderboard'

type TeacherTab = 'assistant' | 'leaderboard'

const TABS: { id: TeacherTab; label: string }[] = [
  { id: 'assistant', label: 'Assistent' },
  { id: 'leaderboard', label: 'Classificació' },
]

interface TeacherPanelProps {
  room: string
  assistant: TeacherAssistant
  hasCode: boolean
  minimized: boolean
  onToggleMinimized: () => void
}

/** Panel lateral del IDE del profesor: chat con la IA y clasificación en directo de la sala. */
export default function TeacherPanel({ room, assistant, hasCode, minimized, onToggleMinimized }: TeacherPanelProps) {
  const [activeTab, setActiveTab] = useState<TeacherTab>('assistant')
  const { students, deniedReason } = useRoomStudents(room)

  if (minimized) {
    return (
      <aside className="h-full bg-ide-panel">
        <button
          onClick={onToggleMinimized}
          aria-label="Obre el panell"
          title="Obre el panell"
          className="flex h-full w-full items-start justify-center pt-3 text-xl hover:bg-ide-hover"
        >
          💬
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full flex-col bg-ide-panel">
      <header className="flex h-9 shrink-0 items-stretch justify-between border-b border-ide-border pr-2">
        <div role="tablist" className="flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-3 text-xs font-semibold uppercase tracking-wide ${
                activeTab === tab.id ? 'border-ide-accent text-ide-text' : 'border-transparent text-ide-muted hover:text-ide-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {room && (
            <Link
              to={`/teacher?room=${encodeURIComponent(room)}`}
              target="_blank"
              rel="noreferrer"
              title="Codi de la sala · obre el tauler d'alumnes"
              className="rounded bg-ide-bg px-2 py-0.5 font-mono text-sm font-bold text-ide-accent hover:bg-ide-hover"
            >
              {room}
            </Link>
          )}
          <button
            onClick={onToggleMinimized}
            aria-label="Minimitza el panell"
            title="Minimitza"
            className="flex h-6 w-6 items-center justify-center rounded text-base leading-none text-ide-muted hover:bg-ide-hover hover:text-ide-text"
          >
            —
          </button>
        </div>
      </header>

      {deniedReason && (
        <p role="alert" className="border-b border-ide-border bg-ide-error/15 px-3 py-2 text-sm text-ide-error">
          {deniedReason} Crea una sala nova des de l'inici.
        </p>
      )}

      {/* El chat se oculta en vez de desmontarse para no perder la conversación */}
      <div role="tabpanel" className={activeTab === 'assistant' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
        <AssistantChat assistant={assistant} room={room} hasCode={hasCode} />
      </div>
      {activeTab === 'leaderboard' && (
        <div role="tabpanel" className="flex min-h-0 flex-1 flex-col">
          <Leaderboard room={room} students={students} />
        </div>
      )}
    </aside>
  )
}
