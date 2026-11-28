import { useTypewriter } from '../useTypewriter'
import PetCharacter from './PetCharacter'

interface PetProps {
  message: string
}

/** Mascota con bocadillo: dice el mensaje como si estuviera hablando. */
export default function Pet({ message }: PetProps) {
  const typedMessage = useTypewriter(message)
  const talking = typedMessage.length < message.length

  return (
    <div className="flex h-56 shrink-0 flex-col justify-end gap-2 px-3 pt-3">
      {/* key: el bocadillo reaparece con animación cada vez que cambia el mensaje */}
      <div key={message} className="relative mr-10 min-h-0 animate-pet-pop">
        <div className="max-h-36 overflow-y-auto rounded-xl bg-ide-text px-3 py-2 text-sm leading-relaxed text-ide-bg shadow-lg">
          <span aria-hidden="true">{typedMessage}</span>
          <span className="sr-only" aria-live="polite">
            {message}
          </span>
        </div>
        <div className="absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 bg-ide-text" />
      </div>
      <div className="flex justify-end pr-2">
        <PetCharacter talking={talking} />
      </div>
    </div>
  )
}
