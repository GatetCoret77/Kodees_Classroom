import { useEffect, useRef, useState } from 'react'
import { socket } from '../../../lib/socket'
import type { Level } from '../../../types'
import { fetchLevel } from '../fetchLevel'
import Pet from './Pet'

const PET_GREETING = "Hola! Sóc aquí per ajudar-te. Si t'encalles, demana'm una pista."
const PET_LOADING = 'Un moment, estic llegint el problema…'
const PET_LOAD_ERROR = 'Ups, no he pogut carregar les pistes. Avisa el professor.'

interface HintsPanelProps {
  levelId: string
}

/** Pistas pregeneradas del problema (las mismas para toda la clase), que se abren una a una. */
export default function HintsPanel({ levelId }: HintsPanelProps) {
  const [level, setLevel] = useState<Level | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    let cancelled = false
    setLevel(null)
    setLoadError(null)
    setHintsUsed(0)
    fetchLevel(levelId)
      .then((loaded) => !cancelled && setLevel(loaded))
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
    }
  }, [levelId])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [hintsUsed])

  const totalHints = level?.hints.length ?? 0
  const revealedHints = level?.hints.slice(0, hintsUsed) ?? []

  const petMessage = loadError
    ? PET_LOAD_ERROR
    : !level
      ? PET_LOADING
      : hintsUsed === 0
        ? PET_GREETING
        : level.hints[hintsUsed - 1]

  const revealNextHint = () => {
    if (hintsUsed >= totalHints) return
    const nextCount = hintsUsed + 1
    setHintsUsed(nextCount)
    socket.emit('hint:reveal', { levelId, hintsUsed: nextCount })
  }

  return (
    <aside className="flex h-full flex-col bg-ide-panel">
      <header className="flex h-9 shrink-0 items-center border-b border-ide-border px-3 text-xs font-semibold uppercase tracking-wide text-ide-muted">
        Pistes
      </header>

      <Pet message={petMessage} />

      <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-3">
        {loadError && <p className="text-sm text-ide-error">{loadError}</p>}
        {revealedHints.map((hint, index) => (
          <li key={index} className="rounded-lg bg-ide-bg px-3 py-2 text-sm leading-relaxed">
            <span className="mb-1 block text-xs font-semibold text-ide-muted">Pista {index + 1}</span>
            {hint}
          </li>
        ))}
      </ol>

      <div className="border-t border-ide-border p-3">
        <button
          onClick={revealNextHint}
          disabled={!level || hintsUsed >= totalHints}
          className="w-full rounded-md bg-ide-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {level && hintsUsed >= totalHints ? 'No queden més pistes' : `Mostra una pista (${hintsUsed}/${totalHints})`}
        </button>
      </div>
    </aside>
  )
}
