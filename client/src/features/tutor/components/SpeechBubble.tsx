interface SpeechBubbleProps {
  label?: string
  text: string
  /** Lo que se ve ahora mismo; mientras se escribe es solo una parte de `text`. */
  visibleText: string
  latest: boolean
}

export default function SpeechBubble({ label, text, visibleText, latest }: SpeechBubbleProps) {
  return (
    <li className={`relative mx-1 animate-pet-pop ${latest ? '' : 'opacity-75'}`}>
      {latest && (
        <div className="absolute -bottom-2 right-8 size-4 rotate-45 bg-[#302d3b]" />
      )}
      <div
        className="relative rounded-3xl bg-[#302d3b] px-5 py-4 text-base leading-7 text-ide-text shadow-lg"
      >
        {label && (
          <span className="mb-3 block text-xs font-bold tracking-wide text-[#c4b5fd]">
            {label}
          </span>
        )}
        <span aria-hidden="true" className="whitespace-pre-wrap break-words">{visibleText}</span>
        <span className="sr-only">{text}</span>
      </div>
    </li>
  )
}
