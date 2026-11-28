import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { TeacherAssistant } from '../useTeacherAssistant'
import ChatBubble from './ChatBubble'
import { VoiceDictationButton } from '../components/VoiceDictationButton'

const SUGGESTIONS = [
  'Crea un programa con 3 errores típicos de bucles',
  'Haz un ejercicio de listas con un error off-by-one',
  '¿Dónde están los errores de mi código?',
]

interface AssistantChatProps {
  assistant: TeacherAssistant
  /** Acciones encima del cuadro de texto (p. ej. "Desa al test") */
  footer?: ReactNode
}

/** Chat del profesor con la IA: genera ejercicios con errores y le dice dónde están. */
export default function AssistantChat({ assistant, footer }: AssistantChatProps) {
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

  return (
    <div className="flex min-h-0 flex-1 flex-col">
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

      {footer && <div className="border-t border-ide-border px-3 pt-3">{footer}</div>}

      <div className="flex flex-col gap-2 p-3">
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
         className="w-full resize-none rounded-md border border-ide-border bg-ide-bg px-2 py-1.5 text-sm outline-none focus:border-ide-accent"
     />
        <div className="flex items-center justify-end gap-2">
          <VoiceDictationButton
              disabled={waiting}
              onTranscript={(textoDictado) =>
                  setDraft((prev) => (prev ? `${prev} ${textoDictado}` : textoDictado))
              }
          />
          <button
              onClick={() => submit(draft)}
              disabled={!draft.trim() || waiting}
              className="rounded-md bg-ide-accent px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  )
}
