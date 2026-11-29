import { useEffect, useRef, useState } from 'react'
import Avatar from '../../../components/ui/Avatar'
import { getStudentAvatarLayers } from '../../../lib/studentProfiles'
import type { RoomChatRole, StudentAvatar } from '../../../types'
import { CHAT_EMOJIS, parseChatContent } from '../emojis'
import { useRoomChat } from '../useRoomChat'

interface RoomChatPanelProps {
  room: string
  name: string
  avatar?: StudentAvatar | null
  role: RoomChatRole
  minimized: boolean
  onToggleMinimized: () => void
}

const TIME_FORMAT = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })

export default function RoomChatPanel({ room, name, avatar = null, role, minimized, onToggleMinimized }: RoomChatPanelProps) {
  const { messages, clientId, error, send } = useRoomChat(room, name, role, avatar)
  const ownAvatar = getStudentAvatarLayers(avatar)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false)
  const bottomRef = useRef<HTMLLIElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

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
    const input = inputRef.current
    const start = input?.selectionStart ?? draft.length
    const end = input?.selectionEnd ?? draft.length
    const nextDraft = `${draft.slice(0, start)}${token}${draft.slice(end)}`
    setDraft(nextDraft)
    setEmojiPickerOpen(false)
    requestAnimationFrame(() => {
      input?.focus()
      input?.setSelectionRange(start + token.length, start + token.length)
    })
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
          <Avatar {...ownAvatar} alt="" className="size-8" />
          <span className="text-[10px] font-semibold uppercase tracking-wide [writing-mode:vertical-rl]">Chat</span>
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full min-w-0 flex-col border-r border-ide-border bg-ide-panel">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-ide-border px-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar {...ownAvatar} alt="" className="size-8" />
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
            const messageAvatar = getStudentAvatarLayers(message.avatar)
            const bubbleStyles = isOwnMessage
              ? 'bg-[#7952df] text-white before:right-[-5px] before:bg-[#7952df]'
              : 'bg-ide-bg text-ide-text before:left-[-5px] before:bg-ide-bg'
            return (
              <li key={message.id} className={`flex items-end gap-3 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                {!isOwnMessage && <Avatar {...messageAvatar} alt="" className="size-11" />}
                <div className={`flex min-w-0 max-w-[82%] flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                  <div className="mb-1 flex items-center gap-2 px-1 text-sm">
                    <span className={`max-w-[160px] truncate font-semibold ${isOwnMessage ? 'text-white' : 'text-ide-text'}`}>
                      {isOwnMessage ? name : isTeacher ? 'Profesor' : message.sender}
                    </span>
                    <time className={`text-xs ${isOwnMessage ? 'text-white/70' : 'text-ide-muted'}`} dateTime={message.sentAt}>
                      {TIME_FORMAT.format(new Date(message.sentAt))}
                    </time>
                  </div>
                  <article className={`relative rounded-2xl px-4 py-3 before:absolute before:bottom-4 before:size-3 before:rotate-45 before:content-[''] ${bubbleStyles}`}>
                    <p className="whitespace-pre-wrap break-words text-base leading-relaxed">
                      {parseChatContent(message.content).map((segment, index) =>
                        segment.type === 'text' ? (
                          <span key={index}>{segment.value}</span>
                        ) : (
                          <img
                            key={index}
                            src={segment.emoji.image}
                            alt={segment.emoji.label}
                            title={segment.emoji.label}
                            className="mx-0.5 inline-block size-10 object-contain align-middle drop-shadow-[0_0_1px_#fff]"
                          />
                        ),
                      )}
                    </p>
                  </article>
                </div>
                {isOwnMessage && <Avatar {...messageAvatar} alt="" className="size-11" />}
              </li>
            )
          })
        )}
        <li ref={bottomRef} aria-hidden="true" className="list-none" />
      </ol>

      <form onSubmit={(event) => void handleSubmit(event)} className="shrink-0 border-t border-ide-border p-3">
        {error && <p role="alert" className="mb-2 text-xs text-ide-error">{error}</p>}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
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
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setEmojiPickerOpen((open) => !open)}
              aria-label={emojiPickerOpen ? 'Cerrar selector de emojis' : 'Abrir selector de emojis'}
              aria-expanded={emojiPickerOpen}
              title="Emojis de Kodee"
              className="grid size-12 place-items-center rounded-lg border border-ide-border bg-ide-bg text-ide-text transition hover:border-ide-accent hover:bg-ide-hover"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01" strokeLinecap="round" />
              </svg>
            </button>
            {emojiPickerOpen && (
              <div
                aria-label="Emojis de Kodee"
                className="absolute bottom-14 right-0 z-30 grid w-56 grid-cols-4 gap-2 rounded-xl border border-ide-border bg-ide-panel p-2 shadow-xl"
              >
                {CHAT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji.token}
                    type="button"
                    onClick={() => insertEmoji(emoji.token)}
                    aria-label={emoji.label}
                    title={emoji.label}
                    className="grid size-11 place-items-center rounded-lg border border-transparent transition hover:border-ide-accent hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-ide-accent"
                  >
                    <img
                      src={emoji.image}
                      alt=""
                      className="size-9 object-contain drop-shadow-[0_0_1px_#fff]"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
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