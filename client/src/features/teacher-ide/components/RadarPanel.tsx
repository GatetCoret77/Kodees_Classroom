import type { Radar } from '../useRadar'

interface RadarPanelProps {
  radar: Radar
}

/** Modo jugar: los alumnos atascados, agrupados por el error que comparten. */
export default function RadarPanel({ radar }: RadarPanelProps) {
  const { groups, sendingGroupId, sentHints } = radar

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="px-3 pb-1 pt-3 text-xs text-ide-muted">
        Alumnos atascados ahora mismo, agrupados por el error que comparten.
      </p>
      {radar.error && <p role="alert" className="px-3 text-sm text-ide-error">{radar.error}</p>}
      <ol aria-live="polite" className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {groups.length === 0 && (
          <li className="rounded-lg border border-dashed border-ide-border p-4 text-center text-sm text-ide-muted">
            De momento no hay nadie atascado. Cuando un alumno falle al comprobar, su error aparecerá aquí.
          </li>
        )}
        {groups.map((group) => {
          const sent = sentHints[group.id]
          const sending = sendingGroupId === group.id
          return (
            <li key={group.id} className="rounded-lg bg-ide-bg p-3">
              <div className="flex items-start gap-3">
                <span
                  aria-label={`${group.students.length} alumnos`}
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-ide-error/15 text-sm font-bold text-ide-error"
                >
                  {group.students.length}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ide-text">{group.label}</p>
                  <p className="mt-0.5 truncate text-xs text-ide-muted" title={group.students.join(', ')}>
                    {group.students.join(', ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void radar.sendHint(group.id)}
                disabled={sendingGroupId !== null}
                className="mt-2 w-full rounded-md border border-ide-border px-3 py-1.5 text-xs font-medium text-ide-text hover:border-ide-accent hover:bg-ide-hover disabled:opacity-40"
              >
                {sending ? 'Escribiendo la pista…' : sent ? 'Enviar otra pista al grupo' : 'Enviar pista al grupo'}
              </button>
              {sent && (
                <p className="mt-2 rounded-md border-l-2 border-ide-success bg-ide-success/5 px-2 py-1.5 text-xs text-ide-muted">
                  Enviada a {sent.students} {sent.students === 1 ? 'alumno' : 'alumnos'}: «{sent.text}»
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
