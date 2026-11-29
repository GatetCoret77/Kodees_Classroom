import { useEffect, useState } from 'react'
import { socket } from '../../../lib/socket'
import type { LeaderboardRow, StudentState } from '../../../types'
import { fetchLeaderboard } from '../fetchLeaderboard'
import Avatar from '../../../components/ui/Avatar'
import { getStudentAvatarLayers } from '../../../lib/studentProfiles'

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
    if (!window.confirm('¿Terminar la sesión? Los alumnos verán la clasificación final en su pantalla.')) return
    socket.emit('session:end', { room })
    setEnded(true)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-3 pb-1 pt-3 text-xs text-ide-muted">
        <span>{students.length} conectados</span>
        <span className="text-right">Puntos · resueltos · pistas · intentos</span>
      </div>
      <ol className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-2">
        {loadError && <li className="text-sm text-ide-error">{loadError}</li>}
        {rows.length === 0 && !loadError && (
          <li className="rounded-xl border border-dashed border-ide-border bg-ide-bg/70 p-4 text-center text-sm leading-5 text-ide-muted">Todavía no ha entrado nadie. Comparte el código de la sala.</li>
        )}
        {rows.map((row, index) => (
          <li key={row.student} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${index === 0 ? 'border-ide-accent/50 bg-ide-accent/10' : 'border-transparent bg-ide-bg'}`}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold ${index === 0 ? 'bg-ide-accent text-white' : 'bg-ide-panel text-ide-muted'}`}>{index + 1}</span>
            <Avatar {...getStudentAvatarLayers(row.avatar)} alt="" className="size-8" />
            <span className="min-w-0 flex-1 truncate font-medium text-ide-text">{row.student}</span>
            <span className="w-10 text-right font-semibold text-ide-accent">{row.score}</span>
            <span className="w-10 text-right font-semibold text-ide-success">{row.solved}</span>
            <span className="w-10 text-right text-ide-muted">{row.hintsUsed}</span>
            <span className="w-8 text-right text-ide-muted">{row.attempts}</span>
          </li>
        ))}
      </ol>
      <div className="border-t border-ide-border p-4">
        <button
          onClick={endSession}
          disabled={!room}
          className="w-full rounded-xl border border-ide-accent/40 bg-ide-accent/10 px-3 py-2.5 text-sm font-semibold text-ide-accent transition hover:bg-ide-accent hover:text-white disabled:opacity-40"
        >
          {ended ? 'Volver a mostrar la clasificación' : 'Terminar y mostrar la clasificación'}
        </button>
      </div>
    </div>
  )
}
