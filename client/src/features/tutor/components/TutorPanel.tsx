import { useState } from 'react'
import FaqList from './FaqList'
import HintsPanel from './HintsPanel'
import PetCharacter from './PetCharacter'

type TutorTab = 'hints' | 'faq'

const TABS: { id: TutorTab; label: string }[] = [
  { id: 'hints', label: 'Pistas' },
  { id: 'faq', label: 'FAQ' },
]

interface TutorPanelProps {
  exerciseId: string | null
  hints: string[]
  solved: boolean
  minimized: boolean
  onToggleMinimized: () => void
}

/** Panel lateral del alumno: pestañas de pistas y preguntas frecuentes, minimizable. */
export default function TutorPanel({ exerciseId, hints, solved, minimized, onToggleMinimized }: TutorPanelProps) {
  const [activeTab, setActiveTab] = useState<TutorTab>('hints')

  if (minimized) {
    return (
      <aside className="h-full bg-ide-panel">
        <button
          onClick={onToggleMinimized}
          aria-label="Abrir las pistas"
          title="Abrir las pistas"
          className="flex h-full w-full flex-col items-center justify-end pb-4 hover:bg-ide-hover"
        >
          <PetCharacter talking={false} small />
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
                activeTab === tab.id
                  ? 'border-ide-accent text-ide-text'
                  : 'border-transparent text-ide-muted hover:text-ide-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={onToggleMinimized}
          aria-label="Minimizar el panel"
          title="Minimizar"
          className="my-auto flex h-6 w-6 items-center justify-center rounded text-base leading-none text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          —
        </button>
      </header>

      {/* Las pistas se ocultan en vez de desmontarse para no perder la conversación */}
      <div role="tabpanel" className={activeTab === 'hints' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
        <HintsPanel exerciseId={exerciseId} hints={hints} solved={solved} />
      </div>
      {activeTab === 'faq' && (
        <div role="tabpanel" className="flex min-h-0 flex-1 flex-col">
          <FaqList />
        </div>
      )}
    </aside>
  )
}
