import { useState } from 'react'

interface WaitingForTeacherProps {
  /** Aún no ha llegado ningún ejercicio (recién entrado): no hay código que revisar */
  firstExercise?: boolean
}

const MESSAGES = {
  solved: {
    icon: '🎉',
    title: '¡Ejercicio resuelto!',
    text: '¡Muy bien! Ahora estate atento/a: el profesor enviará el siguiente ejercicio en breve.',
  },
  first: {
    icon: '⏳',
    title: 'Esperando al profesor',
    text: '¡Ya estás en la sala! Estate atento/a: el profesor enviará el ejercicio en breve.',
  },
}

/** Aviso mientras el alumno espera un ejercicio: al entrar o después de resolver uno. */
export default function WaitingForTeacher({ firstExercise = false }: WaitingForTeacherProps) {
  const [collapsed, setCollapsed] = useState(false)
  const message = firstExercise ? MESSAGES.first : MESSAGES.solved

  if (collapsed) {
    return (
      // Píldora en la esquina para no tapar el código mientras lo revisa
      <div role="status" className="absolute right-4 top-12 z-30 flex items-center gap-3 rounded-full bg-ide-success py-1.5 pl-4 pr-2 text-sm font-medium text-white shadow-lg">
        <span className="h-2 w-2 animate-ping rounded-full bg-white" aria-hidden="true" />
        Ejercicio resuelto · Esperando al profesor…
        <button onClick={() => setCollapsed(false)} className="rounded-full px-2 underline hover:bg-white/15">
          Mostrar
        </button>
      </div>
    )
  }

  return (
    <div role="status" className="absolute inset-0 z-30 flex items-center justify-center bg-ide-bg/80 p-6 backdrop-blur-sm">
      <div className="max-w-md rounded-2xl border border-ide-success/50 bg-ide-panel p-8 text-center shadow-2xl animate-pet-pop">
        <p className="mb-2 text-5xl" aria-hidden="true">
          {message.icon}
        </p>
        <h2 className="mb-2 text-2xl font-bold text-ide-success">{message.title}</h2>
        <p className="mb-6 text-ide-text">{message.text}</p>
        <p className="mb-6 flex items-center justify-center gap-2 text-sm text-ide-muted">
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent" />
          </span>
          Esperando al profesor y al resto de la clase
        </p>
        {!firstExercise && (
          <button onClick={() => setCollapsed(true)} className="text-sm text-ide-muted underline hover:text-ide-text">
            Ver mi código
          </button>
        )}
      </div>
    </div>
  )
}
