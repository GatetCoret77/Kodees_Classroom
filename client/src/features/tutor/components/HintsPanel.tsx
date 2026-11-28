import { useEffect, useRef, useState } from 'react'
import { requestHint } from '../tutorClient'

interface ChatMessage {
  id: number
  role: 'student' | 'tutor'
  text: string
}

export default function HintsPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [waiting, setWaiting] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, waiting])

  const send = async () => {
    const question = draft.trim()
    if (!question || waiting) return
    setDraft('')
    setMessages((current) => [...current, { id: current.length, role: 'student', text: question }])
    setWaiting(true)
    const answer = await requestHint(question)
    setMessages((current) => [...current, { id: current.length, role: 'tutor', text: answer }])
    setWaiting(false)
  }

  return (
    <aside className="flex h-full flex-col bg-ide-panel">
      <header className="flex h-9 shrink-0 items-center border-b border-ide-border px-3 text-xs font-semibold uppercase tracking-wide text-ide-muted">
        Pistes
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && <p className="text-sm text-ide-muted">Demana una pista si t'encalles.</p>}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[90%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
              message.role === 'tutor' ? 'bg-ide-bg' : 'ml-auto bg-ide-accent text-white'
            }`}
          >
            {message.text}
          </div>
        ))}
        {waiting && <div className="w-fit rounded-lg bg-ide-bg px-3 py-2 text-sm text-ide-muted">…</div>}
      </div>

      <div className="flex gap-2 border-t border-ide-border p-3">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void send()
            }
          }}
          rows={2}
          placeholder="Escriu el teu dubte…"
          className="flex-1 resize-none rounded-md border border-ide-border bg-ide-bg px-2 py-1.5 text-sm outline-none focus:border-ide-accent"
        />
        <button
          onClick={() => void send()}
          disabled={!draft.trim() || waiting}
          className="rounded-md bg-ide-accent px-3 text-sm font-medium text-white disabled:opacity-40"
        >
          Demana pista
        </button>
      </div>
    </aside>
  )
}
