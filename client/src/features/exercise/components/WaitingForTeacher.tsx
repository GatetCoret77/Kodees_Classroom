import { useState } from 'react'
import kodeeStudentImage from '../../../../../assets/images/KodeeStudent.png'

interface WaitingForTeacherProps {
  /** Aún no ha llegado ningún ejercicio (recién entrado): no hay código que revisar */
  firstExercise?: boolean
}

const MESSAGES = {
  solved: {
    eyebrow: 'RETO COMPLETADO',
    title: '¡Ejercicio resuelto!',
    text: '¡Muy bien! El profesor está preparando el siguiente desafío.',
    status: 'Esperando el siguiente ejercicio',
  },
  first: {
    eyebrow: 'AULA PREPARADA',
    title: 'Esperando al profesor',
    text: 'Ya estás dentro de la sala. El profesor enviará el primer ejercicio en cuanto esté listo.',
    status: 'Mantente atento: el reto aparecerá aquí',
  },
}

/** Aviso mientras el alumno espera un ejercicio: al entrar o después de resolver uno. */
export default function WaitingForTeacher({ firstExercise = false }: WaitingForTeacherProps) {
  const [collapsed, setCollapsed] = useState(false)
  const message = firstExercise ? MESSAGES.first : MESSAGES.solved

  if (collapsed) {
    return (
      // Píldora en la esquina para no tapar el código mientras lo revisa
      <div role="status" className="absolute right-4 top-12 z-30 flex items-center gap-3 rounded-full border border-ide-border bg-ide-panel py-1.5 pl-4 pr-2 text-sm font-medium text-ide-text shadow-lg">
        <span className="size-2 animate-pulse rounded-full bg-ide-accent" aria-hidden="true" />
        {firstExercise ? 'Esperando al profesor…' : 'Ejercicio resuelto · Esperando al profesor…'}
        <button type="button" onClick={() => setCollapsed(false)} className="rounded-full px-2 text-ide-accent underline transition hover:bg-ide-hover hover:text-ide-text">
          Mostrar
        </button>
      </div>
    )
  }

  return (
    <div role="status" className="absolute inset-0 z-30 flex items-center justify-center bg-ide-bg/85 p-6 backdrop-blur-md">
      <div className="flex w-full max-w-3xl flex-col items-center gap-6 rounded-3xl border border-ide-border/80 bg-ide-panel p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.42)] animate-pet-pop sm:flex-row sm:p-8 sm:text-left">
        <div className="relative grid size-40 shrink-0 place-items-center overflow-hidden rounded-[1.75rem] border border-ide-accent/20 bg-ide-accent/10 p-3 sm:size-48">
          <span className="absolute size-28 rounded-full bg-ide-accent/20 blur-2xl" aria-hidden="true" />
          <img src={kodeeStudentImage} alt="Kodee, listo para aprender" className="relative z-10 size-full object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-ide-accent">{message.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ide-text sm:text-3xl">{message.title}</h2>
          <p className="mt-3 text-sm leading-6 text-ide-muted">{message.text}</p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-ide-border bg-ide-bg px-4 py-2 text-xs font-medium text-ide-muted">
            <span className="size-2 animate-pulse rounded-full bg-ide-accent" aria-hidden="true" />
            {message.status}
          </p>
          {!firstExercise && (
            <button type="button" onClick={() => setCollapsed(true)} className="mt-5 block w-full text-sm font-medium text-ide-accent underline underline-offset-4 transition hover:text-ide-text sm:w-auto">
              Ver mi código
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
