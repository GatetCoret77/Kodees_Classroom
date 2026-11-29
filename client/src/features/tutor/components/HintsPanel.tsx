import { useEffect, useState } from 'react'
import { socket } from '../../../lib/socket'
import PetChat, { type PetMessage } from './PetChat'

const PET_GREETING = '¡Hola! Estoy aquí para ayudarte. Si te atascas, pídeme una pista.'
// També mentre el professor encara no ha enviat cap exercici
const PET_LOADING = 'Cuando el profesor envíe el ejercicio, te ayudaré con pistas.'
const TEACHER_HINT_LABEL = 'Pista del profesor'
const PET_SOLVED = '¡Lo has conseguido! 🎉 Ahora estate atento/a: el profesor enviará el siguiente ejercicio.'

interface HintsPanelProps {
  exerciseId: string | null
  hints: string[]
  solved: boolean
}

/** Pistas pregeneradas del ejercicio (las mismas para toda la clase), que se abren una a una. */
export default function HintsPanel({ exerciseId, hints, solved }: HintsPanelProps) {
  const [hintsUsed, setHintsUsed] = useState(0)
  // Pistas que el profesor envía desde el radar a quienes comparten un error
  const [teacherHints, setTeacherHints] = useState<string[]>([])

  // Ejercicio nuevo: se empieza otra vez desde la primera pista
  useEffect(() => {
    setHintsUsed(0)
    setTeacherHints([])
  }, [exerciseId])

  useEffect(() => {
    const onTeacherHint = ({ text }: { text: string }) => setTeacherHints((current) => [...current, text])
    socket.on('hint:teacher', onTeacherHint)
    return () => {
      socket.off('hint:teacher', onTeacherHint)
    }
  }, [])

  const totalHints = hints.length
  const petMessages = buildPetMessages(exerciseId, hints, hintsUsed, solved, teacherHints)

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
          {exerciseId && hintsUsed >= totalHints ? 'No quedan más pistas' : `Mostrar una pista (${hintsUsed}/${totalHints})`}
        </button>
      </div>
    </div>
  )
}

function buildPetMessages(
  exerciseId: string | null,
  hints: string[],
  hintsUsed: number,
  solved: boolean,
  teacherHints: string[],
): PetMessage[] {
  if (!exerciseId) return [{ text: PET_LOADING }]
  const revealed = hints.slice(0, hintsUsed).map((text, index) => ({ label: `Pista ${index + 1}`, text }))
  const fromTeacher = teacherHints.map((text) => ({ label: TEACHER_HINT_LABEL, text }))
  const messages = [{ text: PET_GREETING }, ...revealed, ...fromTeacher]
  return solved ? [...messages, { text: PET_SOLVED }] : messages
}
