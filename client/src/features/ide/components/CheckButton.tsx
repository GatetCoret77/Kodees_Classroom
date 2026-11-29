import { Check, X, type LucideIcon } from 'lucide-react'
import type { CheckVerdict } from '../Ide'

const VERDICT_STYLES: Record<CheckVerdict, { label: string; icon: LucideIcon | null; className: string }> = {
  solved: { label: 'Resuelto', icon: Check, className: 'bg-ide-success/20 text-ide-success' },
  'not-solved': { label: 'Todavía no', icon: X, className: 'bg-ide-error/20 text-ide-error' },
  unavailable: { label: 'Sin comprobar', icon: null, className: 'bg-ide-hover text-ide-muted' },
}

interface CheckButtonProps {
  checking: boolean
  /** Ya está resuelto: el botón se bloquea para no volver a enviarlo */
  solved: boolean
  verdict: CheckVerdict | null
  onCheck: () => void
}

/** Botón para enviar el código a comprobar y resultado de la última comprobación. */
export default function CheckButton({ checking, solved, verdict, onCheck }: CheckButtonProps) {
  const VerdictIcon = verdict ? VERDICT_STYLES[verdict].icon : null
  return (
    <div className="flex items-center gap-2 px-2">
      {verdict && !checking && !solved && (
        <span role="status" className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${VERDICT_STYLES[verdict].className}`}>
          {VerdictIcon && <VerdictIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />}
          {VERDICT_STYLES[verdict].label}
        </span>
      )}
      <button
        onClick={onCheck}
        disabled={checking || solved}
        title={solved ? 'Ya has resuelto este ejercicio' : 'Ejecuta el programa y comprueba si ya está corregido del todo'}
        className="flex items-center gap-1.5 rounded-xl bg-ide-accent px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {!checking && <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />}
        {solved ? 'Resuelto' : checking ? 'Comprobando…' : 'Comprobar'}
      </button>
    </div>
  )
}
