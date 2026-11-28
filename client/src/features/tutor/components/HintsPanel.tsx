import { useEffect, useState } from 'react'
import { socket } from '../../../lib/socket'
import type { Level } from '../../../types'
import { fetchLevel } from '../fetchLevel'
import PetChat, { type PetMessage } from './PetChat'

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

  const totalHints = level?.hints.length ?? 0
  const petMessages = buildPetMessages(level, loadError, hintsUsed)

  const revealNextHint = () => {
    if (hintsUsed >= totalHints) return
    const nextCount = hintsUsed + 1
    setHintsUsed(nextCount)
    socket.emit('hint:reveal', { levelId, hintsUsed: nextCount })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PetChat messages={petMessages} />

      <div className="border-t border-ide-border p-3">
        <button
          onClick={revealNextHint}
          disabled={!level || hintsUsed >= totalHints}
          className="w-full rounded-md bg-ide-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {level && hintsUsed >= totalHints ? 'No queden més pistes' : `Mostra una pista (${hintsUsed}/${totalHints})`}
        </button>
      </div>
    </div>
  )
}

function buildPetMessages(level: Level | null, loadError: string | null, hintsUsed: number): PetMessage[] {
  if (loadError) return [{ text: PET_LOAD_ERROR }]
  if (!level) return [{ text: PET_LOADING }]
  const hints = level.hints.slice(0, hintsUsed).map((text, index) => ({ label: `Pista ${index + 1}`, text }))
  return [{ text: PET_GREETING }, ...hints]
}
