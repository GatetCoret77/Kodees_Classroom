import type { CheckVerdict } from '../Ide'

const VERDICT_STYLES: Record<CheckVerdict, { label: string; className: string }> = {
  solved: { label: '✓ Resolt', className: 'bg-ide-success/20 text-ide-success' },
  'not-solved': { label: '✗ Encara no', className: 'bg-ide-error/20 text-ide-error' },
  unavailable: { label: 'Sense comprovar', className: 'bg-ide-hover text-ide-muted' },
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
        <span role="status" className={`rounded px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLES[verdict].className}`}>
          {VERDICT_STYLES[verdict].label}
        </span>
      )}
      <button
        onClick={onCheck}
        disabled={checking || solved}
        title={solved ? 'Ja has resolt aquest exercici' : 'Executa el programa i comprova si ja està corregit del tot'}
        className="rounded-md bg-ide-success px-3 py-1 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
      >
        {solved ? '✓ Resolt' : checking ? 'Comprovant…' : '✓ Comprovar'}
      </button>
    </div>
  )
}
