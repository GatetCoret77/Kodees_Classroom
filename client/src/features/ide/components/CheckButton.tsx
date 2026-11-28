import type { CheckVerdict } from '../Ide'

const VERDICT_STYLES: Record<CheckVerdict, { label: string; className: string }> = {
  solved: { label: '✓ Resuelto', className: 'bg-ide-success/20 text-ide-success' },
  'not-solved': { label: '✗ Todavía no', className: 'bg-ide-error/20 text-ide-error' },
  unavailable: { label: 'Sin comprobar', className: 'bg-ide-hover text-ide-muted' },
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
  return (
    <div className="flex items-center gap-2 px-2">
      {verdict && !checking && !solved && (
        <span role="status" className={`rounded-full px-3 py-1 text-xs font-semibold ${VERDICT_STYLES[verdict].className}`}>
          {VERDICT_STYLES[verdict].label}
        </span>
      )}
      <button
        onClick={onCheck}
        disabled={checking || solved}
        title={solved ? 'Ya has resuelto este ejercicio' : 'Ejecuta el programa y comprueba si ya está corregido del todo'}
        className="rounded-xl bg-ide-accent px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {solved ? '✓ Resuelto' : checking ? 'Comprobando…' : '✓ Comprobar'}
      </button>
    </div>
  )
}
