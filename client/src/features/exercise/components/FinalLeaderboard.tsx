import type { LeaderboardRow } from '../../../types'
import Avatar from '../../../components/ui/Avatar'
import { getStudentAvatarLayers } from '../../../lib/studentProfiles'

interface FinalLeaderboardProps {
  rows: LeaderboardRow[]
  studentName: string
  onClose: () => void
}

/** Clasificación final que ven los alumnos cuando el profesor la enseña. */
export default function FinalLeaderboard({ rows, studentName, onClose }: FinalLeaderboardProps) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="final-leaderboard-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="flex max-h-full w-full max-w-xl flex-col rounded-3xl border border-ide-border bg-ide-panel p-7 text-ide-text shadow-2xl animate-pet-pop">
        <p className="text-center font-mono text-xs font-semibold tracking-[0.18em] text-ide-accent">FIN DE LA SESIÓN</p>
        <h2 id="final-leaderboard-title" className="mb-1 mt-2 text-center text-2xl font-bold">
          Clasificación final
        </h2>
        <p className="mb-6 text-center text-sm text-ide-muted">10 puntos por problema resuelto y −1 por cada intento fallido</p>
        <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto">
          {rows.map((row, index) => (
            <li
              key={row.student}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${
                row.student === studentName ? 'border-ide-accent bg-ide-accent/15' : 'border-transparent bg-ide-bg'
              }`}
            >
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold ${index === 0 ? 'bg-ide-accent text-white' : 'bg-ide-panel text-ide-muted'}`}>{index + 1}</span>
              <Avatar {...getStudentAvatarLayers(row.avatar)} alt="" className="size-9" />
              <span className="min-w-0 flex-1 truncate font-medium">{row.student}</span>
              <span className="w-16 text-right font-semibold text-ide-accent">{row.score} ptos</span>
              <span className="text-sm text-ide-success">{row.solved} resueltos</span>
              <span className="w-20 text-right text-sm text-ide-muted">{row.hintsUsed} pistas</span>
              <span className="w-24 text-right text-sm text-ide-muted">{row.attempts} intentos</span>
            </li>
          ))}
        </ol>
        <button onClick={onClose} className="mt-5 rounded-xl bg-ide-accent px-4 py-2.5 font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent">
          Cerrar
        </button>
      </div>
    </div>
  )
}
