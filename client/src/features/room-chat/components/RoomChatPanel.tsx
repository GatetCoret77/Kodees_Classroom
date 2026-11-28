import { useEffect, useRef, useState } from 'react'
import teacherImage from '../../../../../assets/images/Teacher.jpg'
import type { RoomChatRole } from '../../../types'
import { CHAT_EMOJIS, parseChatContent } from '../emojis'
import { useRoomChat } from '../useRoomChat'

interface RoomChatPanelProps {
  room: string
  name: string
  role: RoomChatRole
  minimized: boolean
  onToggleMinimized: () => void
}

const TIME_FORMAT = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })

export default function RoomChatPanel({ room, name, role, minimized, onToggleMinimized }: RoomChatPanelProps) {
  const { messages, clientId, error, send } = useRoomChat(room, name, role)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false)
  const bottomRef = useRef<HTMLLIElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending || !draft.trim()) return
    setSending(true)
    if (await send(draft)) setDraft('')
    setSending(false)
  }

  const insertEmoji = (token: string) => {
    setDraft((current) => current.length + token.length <= 500 ? `${current}${token}` : current)
    setEmojiPickerOpen(false)
    textareaRef.current?.focus()
  }

  if (minimized) {
    return (
      <aside className="h-full overflow-hidden border-r border-ide-border bg-ide-panel">
        <button
          type="button"
          onClick={onToggleMinimized}
          aria-label="Abrir el chat de clase"
          title="Abrir el chat de clase"
          className="flex h-full w-full flex-col items-center gap-2 pt-3 text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          <img src={teacherImage} alt="" className="size-8 rounded-full object-cover" />
          <span className="text-[10px] font-semibold uppercase tracking-wide [writing-mode:vertical-rl]">Chat</span>
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full min-w-0 flex-col border-r border-ide-border bg-ide-panel">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-ide-border px-3">
        <div className="flex min-w-0 items-center gap-2">
          <img src={teacherImage} alt="Foto del profesor" className="size-8 rounded-full object-cover" />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-ide-text">Chat de clase</h2>
            <p className="text-[11px] text-ide-muted">Sala {room}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMinimized}
          aria-label="Minimizar el chat de clase"
          title="Minimizar el chat"
          className="ml-2 flex size-7 shrink-0 items-center justify-center rounded text-lg leading-none text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          —
        </button>
      </header>

      <ol aria-label="Mensajes del chat" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <li className="m-auto max-w-[220px] text-center text-sm text-ide-muted">
            Todavía no hay mensajes. ¡Saluda a la clase!
          </li>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.senderId === clientId
            const isTeacher = message.role === 'teacher'
            return (
              <li key={message.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <article className={`max-w-[90%] rounded-xl px-3 py-2 ${isOwnMessage ? 'bg-[#7952df] text-white' : 'bg-ide-bg text-ide-text'}`}>
                  <div className="mb-1 flex items-center gap-1.5">
                    {!isOwnMessage && isTeacher && <img src={teacherImage} alt="" className="size-5 rounded-full object-cover" />}
                    {!isOwnMessage && !isTeacher && (
                      <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-white/10 text-[10px] font-semibold">
                        {message.sender.trim().slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="max-w-[130px] truncate text-[11px] font-semibold">
                      {isOwnMessage ? 'Tu' : isTeacher ? 'Profesor' : message.sender}
                    </span>
                    <time className="text-[10px] opacity-70" dateTime={message.sentAt}>
                      {TIME_FORMAT.format(new Date(message.sentAt))}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm">
                    {parseChatContent(message.content).map((segment, index) =>
                      segment.type === 'emoji' ? (
                        <img
                          key={`${segment.emoji.token}-${index}`}
                          src={segment.emoji.image}
                          alt={segment.emoji.label}
                          title={segment.emoji.label}
                          className="inline-block size-8 align-[-0.4em] object-contain [filter:drop-shadow(1px_0_0_rgba(255,255,255,0.9))_drop-shadow(-1px_0_0_rgba(255,255,255,0.9))_drop-shadow(0_1px_0_rgba(255,255,255,0.9))_drop-shadow(0_-1px_0_rgba(255,255,255,0.9))]"
                        />
                      ) : (
                        <span key={`text-${index}`}>{segment.value}</span>
                      ),
                    )}
                  </p>
                </article>
              </li>
            )
          })
        )}
        <li ref={bottomRef} aria-hidden="true" className="list-none" />
      </ol>

      <form onSubmit={(event) => void handleSubmit(event)} className="relative shrink-0 border-t border-ide-border p-3">
        {error && <p role="alert" className="mb-2 text-xs text-ide-error">{error}</p>}
        {emojiPickerOpen && (
          <div
            id="room-chat-emoji-picker"
            role="group"
            aria-label="Emoticonos de Kodee"
            className="absolute bottom-full left-3 right-3 z-10 mb-2 max-h-56 overflow-y-auto rounded-2xl border border-ide-border bg-ide-panel p-2 shadow-xl"
          >
            <div className="grid grid-cols-5 gap-1">
              {CHAT_EMOJIS.map((emoji) => (
                <button
                  key={emoji.token}
                  type="button"
                  onClick={() => insertEmoji(emoji.token)}
                  aria-label={`Insertar ${emoji.label.toLowerCase()}`}
                  title={emoji.label}
                  className="grid aspect-square place-items-center rounded-xl transition hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-ide-accent"
                >
                  <img
                    src={emoji.image}
                    alt=""
                    className="size-10 object-contain [filter:drop-shadow(1px_0_0_rgba(255,255,255,0.9))_drop-shadow(-1px_0_0_rgba(255,255,255,0.9))_drop-shadow(0_1px_0_rgba(255,255,255,0.9))_drop-shadow(0_-1px_0_rgba(255,255,255,0.9))]"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            aria-label="Escribe un mensaje para la clase"
            maxLength={500}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter envía (pasando por handleSubmit); Shift+Enter hace un salto de línea
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }}
            placeholder="Escribe un mensaje..."
            className="h-12 min-h-12 min-w-0 flex-1 resize-none rounded-lg border border-ide-border bg-ide-bg px-3 py-1.5 text-sm text-ide-text outline-none placeholder:text-ide-muted focus:border-ide-accent"
          />
          <button
            type="button"
            onClick={() => setEmojiPickerOpen((open) => !open)}
            aria-label={emojiPickerOpen ? 'Cerrar los emoticonos' : 'Abrir los emoticonos'}
            aria-expanded={emojiPickerOpen}
            aria-controls={emojiPickerOpen ? 'room-chat-emoji-picker' : undefined}
            title="Emoticonos de Kodee"
            className="grid size-12 shrink-0 place-items-center rounded-lg border border-ide-border text-xl text-ide-text transition hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-ide-accent"
          >
            <span aria-hidden="true">☺</span>
          </button>
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Enviar el mensaje"
            className="grid size-12 shrink-0 place-items-center rounded-lg bg-[#7952df] text-white transition hover:bg-[#8967e7] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>
      </form>
    </aside>
  )
}