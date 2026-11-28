import type { LeaderboardRow } from '../../../types'

const MEDALS = ['🥇', '🥈', '🥉']

interface FinalLeaderboardProps {
  rows: LeaderboardRow[]
  studentName: string
  onClose: () => void
}

/** Clasificación final que ven los alumnos cuando el profesor la enseña. */
export default function FinalLeaderboard({ rows, studentName, onClose }: FinalLeaderboardProps) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="final-leaderboard-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="flex max-h-full w-full max-w-lg flex-col rounded-2xl border border-ide-border bg-ide-panel p-6 text-ide-text shadow-2xl animate-pet-pop">
        <h2 id="final-leaderboard-title" className="mb-1 text-center text-2xl font-bold">
          Clasificación final 🏆
        </h2>
        <p className="mb-4 text-center text-sm text-ide-muted">Ejercicios resueltos y pistas utilizadas</p>
        <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto">
          {rows.map((row, index) => (
            <li
              key={row.student}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
                row.student === studentName ? 'bg-ide-accent/25 ring-1 ring-ide-accent' : 'bg-ide-bg'
              }`}
            >
              <span className="w-8 text-center text-lg font-bold">{MEDALS[index] ?? index + 1}</span>
              <span className="flex-1 font-medium">{row.student}</span>
              <span className="text-sm">✅ {row.solved}</span>
              <span className="w-16 text-right text-sm text-ide-muted">💡 {row.hintsUsed}</span>
            </li>
          ))}
        </ol>
        <button onClick={onClose} className="mt-4 rounded-md bg-ide-accent px-4 py-2 font-medium text-white">
          Cerrar
        </button>
      </div>
    </div>
  )
}
