import { useEffect, useState } from 'react'
import { socket } from '../../../lib/socket'
import PetChat, { type PetMessage } from './PetChat'

const PET_GREETING = "Hola! Sóc aquí per ajudar-te. Si t'encalles, demana'm una pista."
// També mentre el professor encara no ha enviat cap exercici
const PET_LOADING = "Quan el professor enviï l'exercici, t'ajudaré amb pistes."
const PET_SOLVED = 'Ho has aconseguit! 🎉 Ara estigues atent/a: el professor enviarà el següent exercici.'

interface HintsPanelProps {
  exerciseId: string | null
  hints: string[]
  solved: boolean
}

/** Pistas pregeneradas del ejercicio (las mismas para toda la clase), que se abren una a una. */
export default function HintsPanel({ exerciseId, hints, solved }: HintsPanelProps) {
  const [hintsUsed, setHintsUsed] = useState(0)

  // Ejercicio nuevo: se empieza otra vez desde la primera pista
  useEffect(() => setHintsUsed(0), [exerciseId])

  const totalHints = hints.length
  const petMessages = buildPetMessages(exerciseId, hints, hintsUsed, solved)

  const revealNextHint = () => {
    if (hintsUsed >= totalHints) return
    const nextCount = hintsUsed + 1
    setHintsUsed(nextCount)
    if (exerciseId) socket.emit('hint:reveal', { levelId: exerciseId, hintsUsed: nextCount })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PetChat messages={petMessages} />

      <div className="border-t border-ide-border p-3">
        <button
          onClick={revealNextHint}
          disabled={!exerciseId || solved || hintsUsed >= totalHints}
          className="w-full rounded-md bg-ide-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          {exerciseId && hintsUsed >= totalHints ? 'No queden més pistes' : `Mostra una pista (${hintsUsed}/${totalHints})`}
        </button>
      </div>
    </div>
  )
}

function buildPetMessages(exerciseId: string | null, hints: string[], hintsUsed: number, solved: boolean): PetMessage[] {
  if (!exerciseId) return [{ text: PET_LOADING }]
  const revealed = hints.slice(0, hintsUsed).map((text, index) => ({ label: `Pista ${index + 1}`, text }))
  const messages = [{ text: PET_GREETING }, ...revealed]
  return solved ? [...messages, { text: PET_SOLVED }] : messages
}
