interface SpeechBubbleProps {
  label?: string
  text: string
  /** Lo que se ve ahora mismo; mientras se escribe es solo una parte de `text`. */
  visibleText: string
  latest: boolean
}

export default function SpeechBubble({ label, text, visibleText, latest }: SpeechBubbleProps) {
  return (
    <li className={`relative mr-6 animate-pet-pop ${latest ? '' : 'opacity-60'}`}>
      <div className="rounded-xl bg-ide-text px-3 py-2 text-sm leading-relaxed text-ide-bg shadow-lg">
        {label && <span className="mb-0.5 block text-xs font-semibold text-ide-accent">{label}</span>}
        <span aria-hidden="true">{visibleText}</span>
        <span className="sr-only">{text}</span>
      </div>
      {/* Solo el último bocadillo "sale" de la mascota */}
      {latest && <div className="absolute -bottom-1.5 right-4 h-3 w-3 rotate-45 bg-ide-text" />}
    </li>
  )
}
