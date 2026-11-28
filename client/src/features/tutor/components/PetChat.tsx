import { useTypewriter } from '../useTypewriter'
import PetCharacter from './PetCharacter'
import SpeechBubble from './SpeechBubble'

export interface PetMessage {
  label?: string
  text: string
}

interface PetChatProps {
  messages: PetMessage[]
}

/** Mascota abajo; sus mensajes se apilan encima y los antiguos van subiendo. */
export default function PetChat({ messages }: PetChatProps) {
  const latestText = messages.at(-1)?.text ?? ''
  const typedLatest = useTypewriter(latestText)
  const talking = typedLatest.length < latestText.length

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* flex-col-reverse mantiene el scroll pegado abajo mientras crecen los mensajes */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-3 pt-3">
        <ol className="flex flex-col gap-3 pb-2" aria-live="polite">
          {messages.map((message, index) => {
            const latest = index === messages.length - 1
            return (
              <SpeechBubble
                key={`${index}-${message.text}`}
                label={message.label}
                text={message.text}
                visibleText={latest ? typedLatest : message.text}
                latest={latest}
              />
            )
          })}
        </ol>
      </div>
      <div className="flex shrink-0 justify-end px-5 pb-2 pt-1">
        <PetCharacter talking={talking} />
      </div>
    </div>
  )
}
