import { useEffect, useState } from 'react'
import { socket } from '../../../lib/socket'
import type { LeaderboardRow, StudentState } from '../../../types'
import { fetchLeaderboard } from '../fetchLeaderboard'

const MEDALS = ['🥇', '🥈', '🥉']

interface LeaderboardProps {
  room: string
  /** Cada cambio en la sala (pistas, intentos, entradas) vuelve a pedir la clasificación */
  students: StudentState[]
}

/** Clasificación en directo. Los alumnos solo la ven cuando el profesor termina la sesión. */
export default function Leaderboard({ room, students }: LeaderboardProps) {
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (!room) return
    let cancelled = false
    fetchLeaderboard(room)
      .then((loaded) => {
        if (cancelled) return
        setRows(loaded)
        setLoadError(null)
      })
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
    }
  }, [room, students])

  const endSession = () => {
    if (!window.confirm('Vols acabar la sessió? Els alumnes veuran la classificació final a la seva pantalla.')) return
    socket.emit('session:end', { room })
    setEnded(true)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-3 pb-1 pt-3 text-xs text-ide-muted">
        <span>{students.length} connectats</span>
        <span>✅ resolts · 💡 pistes · intents</span>
      </div>
      <ol className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-2">
        {loadError && <li className="text-sm text-ide-error">{loadError}</li>}
        {rows.length === 0 && !loadError && (
          <li className="text-sm text-ide-muted">Encara no hi ha entrat ningú. Comparteix el codi de la sala.</li>
        )}
        {rows.map((row, index) => (
          <li key={row.student} className="flex items-center gap-2 rounded-lg bg-ide-bg px-3 py-2 text-sm">
            <span className="w-7 text-center font-bold text-ide-muted">{MEDALS[index] ?? index + 1}</span>
            <span className="flex-1 truncate font-medium">{row.student}</span>
            <span className="w-10 text-right font-semibold text-ide-success">✅ {row.solved}</span>
            <span className="w-10 text-right">💡 {row.hintsUsed}</span>
            <span className="w-8 text-right text-ide-muted">{row.attempts}</span>
          </li>
        ))}
      </ol>
      <div className="border-t border-ide-border p-3">
        <button
          onClick={endSession}
          disabled={!room}
          className="w-full rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-40"
        >
          {ended ? 'Torna a mostrar la classificació 🏁' : 'Acaba i mostra la classificació 🏁'}
        </button>
      </div>
    </div>
  )
}
