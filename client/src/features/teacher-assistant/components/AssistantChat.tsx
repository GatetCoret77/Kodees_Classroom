import { useEffect, useRef, useState } from 'react'
import type { TeacherAssistant } from '../useTeacherAssistant'
import ChatBubble from './ChatBubble'

const SUGGESTIONS = [
  'Crea un programa con 3 errores típicos sobre bucles',
  'Haz un ejercicio de listas con un error de off-by-one',
  '¿Dónde están los errores de mi código?',
]

interface AssistantChatProps {
  assistant: TeacherAssistant
  minimized: boolean
  onToggleMinimized: () => void
}

/** Chat del profesor con la IA: genera ejercicios con errores y le dice dónde están. */
export default function AssistantChat({ assistant, minimized, onToggleMinimized }: AssistantChatProps) {
  const { entries, waiting, send } = assistant
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [entries, waiting])

  const submit = (text: string) => {
    const message = text.trim()
    if (!message || waiting) return
    setDraft('')
    void send(message)
  }

  if (minimized) {
    return (
      <aside className="h-full bg-ide-panel">
        <button
          onClick={onToggleMinimized}
          aria-label="Abrir el asistente"
          title="Abrir el asistente"
          className="flex h-full w-full items-start justify-center pt-3 text-xl hover:bg-ide-hover"
        >
          💬
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full flex-col bg-ide-panel">
      <header className="flex h-9 shrink-0 items-center justify-between border-b border-ide-border px-3 text-xs font-semibold uppercase tracking-wide text-ide-muted">
        Asistente IA
        <button
          onClick={onToggleMinimized}
          aria-label="Minimizar el asistente"
          title="Minimizar"
          className="flex h-6 w-6 items-center justify-center rounded text-base leading-none hover:bg-ide-hover hover:text-ide-text"
        >
          —
        </button>
      </header>

      <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        {entries.length === 0 && (
          <li className="space-y-2">
            <p className="text-sm text-ide-muted">
              Pídeme un ejercicio con errores o pregúntame qué falla en el código. Marcaré los errores en el editor.
            </p>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => submit(suggestion)}
                className="block w-full rounded-md border border-ide-border px-3 py-2 text-left text-sm hover:border-ide-accent hover:bg-ide-hover"
              >
                {suggestion}
              </button>
            ))}
          </li>
        )}
        {entries.map((entry) => (
          <ChatBubble key={entry.id} entry={entry} />
        ))}
        {waiting && <li className="w-fit rounded-lg bg-ide-bg px-3 py-2 text-sm text-ide-muted">Pensando…</li>}
      </ol>

      <div className="flex gap-2 border-t border-ide-border p-3">
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              submit(draft)
            }
          }}
          rows={2}
          placeholder="Escribe al asistente…"
          className="flex-1 resize-none rounded-md border border-ide-border bg-ide-bg px-2 py-1.5 text-sm outline-none focus:border-ide-accent"
        />
        <button
          onClick={() => submit(draft)}
          disabled={!draft.trim() || waiting}
          className="rounded-md bg-ide-accent px-3 text-sm font-medium text-white disabled:opacity-40"
        >
          Enviar
        </button>
      </div>
    </aside>
  )
}
