import { useState } from 'react'

/** Aviso después de resolver: el alumno espera el siguiente ejercicio y presta atención. */
export default function WaitingForTeacher() {
  const [collapsed, setCollapsed] = useState(false)

  if (collapsed) {
    return (
      // Píldora en la esquina para no tapar el código mientras lo revisa
      <div role="status" className="absolute right-4 top-12 z-30 flex items-center gap-3 rounded-full bg-ide-success py-1.5 pl-4 pr-2 text-sm font-medium text-white shadow-lg">
        <span className="h-2 w-2 animate-ping rounded-full bg-white" aria-hidden="true" />
        Exercici resolt · Esperant el professor…
        <button onClick={() => setCollapsed(false)} className="rounded-full px-2 underline hover:bg-white/15">
          Mostra
        </button>
      </div>
    )
  }

  return (
    <div role="status" className="absolute inset-0 z-30 flex items-center justify-center bg-ide-bg/80 p-6 backdrop-blur-sm">
      <div className="max-w-md rounded-2xl border border-ide-success/50 bg-ide-panel p-8 text-center shadow-2xl animate-pet-pop">
        <p className="mb-2 text-5xl" aria-hidden="true">
          🎉
        </p>
        <h2 className="mb-2 text-2xl font-bold text-ide-success">Exercici resolt!</h2>
        <p className="mb-6 text-ide-text">
          Molt bé! Ara estigues atent/a: el professor enviarà el següent exercici d'aquí a poc.
        </p>
        <p className="mb-6 flex items-center justify-center gap-2 text-sm text-ide-muted">
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-ide-accent" />
          </span>
          Esperant el professor i la resta de l'aula
        </p>
        <button onClick={() => setCollapsed(true)} className="text-sm text-ide-muted underline hover:text-ide-text">
          Veure el meu codi
        </button>
      </div>
    </div>
  )
}
