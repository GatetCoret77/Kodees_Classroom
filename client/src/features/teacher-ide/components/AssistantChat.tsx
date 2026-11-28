import { useEffect, useRef, useState } from 'react'
import type { TeacherAssistant } from '../useTeacherAssistant'
import ChatBubble from './ChatBubble'
import { VoiceDictationButton } from '../components/VoiceDictationButton'

const SUGGESTIONS = [
  'Crea un programa amb 3 errors típics de bucles',
  'Fes un exercici de llistes amb un error off-by-one',
  'On són els errors del meu codi?',
]

interface AssistantChatProps {
  assistant: TeacherAssistant
  room: string
  hasCode: boolean
}

/** Chat del profesor con la IA: genera ejercicios con errores, le dice dónde están y los envía. */
export default function AssistantChat({ assistant, room, hasCode }: AssistantChatProps) {
  const { entries, waiting, send, publishing, publish } = assistant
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
              Demana'm un exercici amb errors o pregunta'm què falla al codi. Marcaré els errors a l'editor.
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
        {waiting && <li className="w-fit rounded-lg bg-ide-bg px-3 py-2 text-sm text-ide-muted">Pensant…</li>}
      </ol>

      <div className="border-t border-ide-border px-3 pt-3">
        <button
          onClick={() => void publish()}
          disabled={!room || !hasCode || publishing || waiting}
          className="w-full rounded-md border border-ide-success px-3 py-1.5 text-sm font-medium text-ide-success hover:bg-ide-success/10 disabled:opacity-40"
        >
          {publishing ? 'Preparant pistes i enviant…' : room ? 'Envia a la classe' : "Obre l'IDE des d'una sala per enviar"}
        </button>
      </div>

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
         placeholder="Escriu a l'assistent…"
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
            Envia
          </button>
        </div>
      </div>
    </div>
  )
}
