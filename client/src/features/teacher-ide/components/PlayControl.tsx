import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRoomStudents } from '../../../hooks/useRoomStudents'
import { usePlaySession } from '../usePlaySession'
import { useRadar } from '../useRadar'
import Leaderboard from './Leaderboard'
import PlayProblemList from './PlayProblemList'
import RadarPanel from './RadarPanel'

interface PanelControls {
  minimized: boolean
  onToggleMinimized: () => void
}

interface PlayControlProps {
  quizId: string
  room: string
  /** Xat de la classe; el pone la página */
  renderChat: (controls: PanelControls) => ReactNode
}

/** Modo jugar: el profesor ve el código de la sala, envía los problemas y sigue la clasificación. */
export default function PlayControl({ quizId, room, renderChat }: PlayControlProps) {
  const session = usePlaySession(quizId, room)
  const { students, joined, deniedReason } = useRoomStudents(room)
  const radar = useRadar(room, joined)
  const [sideTab, setSideTab] = useState<'radar' | 'leaderboard'>('radar')
  const stuckCount = radar.groups.reduce((total, group) => total + group.students.length, 0)
  const [chatMinimized, setChatMinimized] = useState(false)

  return (
    <div className="flex h-screen bg-[#17171c] text-ide-text">
      <div className={`shrink-0 ${chatMinimized ? 'w-14' : 'w-80'}`}>
        {renderChat({ minimized: chatMinimized, onToggleMinimized: () => setChatMinimized((minimized) => !minimized) })}
      </div>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-ide-border bg-ide-panel/70 px-6 py-3">
          <div className="min-w-0">
            <button type="button" onClick={() => window.close()} className="text-xs text-ide-muted hover:text-ide-text">
              Volver
            </button>
            <h1 className="truncate text-lg font-semibold">{session.quiz?.title ?? 'Test'}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-sm">
            <span className="text-ide-muted">
              {students.length === 1 ? '1 alumno conectado' : `${students.length} alumnos conectados`}
            </span>
            <Link
              to={`/teacher/hub/${quizId}/edit`}
              className="rounded-xl border border-ide-border px-3 py-2 text-sm text-ide-text transition hover:border-ide-accent hover:bg-ide-hover"
            >
              Editar
            </Link>
            <Link
              to={`/teacher?room=${encodeURIComponent(room)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-ide-border px-3 py-2 text-sm text-ide-text transition hover:border-ide-accent hover:bg-ide-hover"
            >
              Panel de alumnos
            </Link>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(320px,2fr)] gap-6 p-7">
          <div className="flex min-h-0 flex-col gap-5">
            <section aria-label="Código de la sala" className="rounded-3xl border border-ide-border bg-ide-panel px-7 py-6 shadow-[0_12px_30px_rgba(0,0,0,0.16)]">
              <p className="text-sm text-ide-muted">
                Los alumnos entran en <span className="font-semibold text-white">{window.location.host}</span> con el código
              </p>
              <p className="mt-2 font-mono text-6xl font-bold tracking-[0.2em] text-ide-accent">{room}</p>
              {deniedReason && <p role="alert" className="mt-3 text-sm text-ide-error">{deniedReason}</p>}
            </section>
            <PlayProblemList session={session} />
          </div>

          <aside aria-label="La clase en directo" className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-ide-border bg-ide-panel shadow-[0_12px_30px_rgba(0,0,0,0.16)]">
            <div role="tablist" className="flex shrink-0 border-b border-ide-border">
              {([['radar', 'Radar de errores'], ['leaderboard', 'Clasificación']] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={sideTab === id}
                  onClick={() => setSideTab(id)}
                  className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide ${
                    sideTab === id ? 'border-ide-accent text-ide-text' : 'border-transparent text-ide-muted hover:text-ide-text'
                  }`}
                >
                  {label}
                  {id === 'radar' && stuckCount > 0 && (
                    <span className="rounded-full bg-ide-error/20 px-1.5 text-[10px] text-ide-error">{stuckCount}</span>
                  )}
                </button>
              ))}
            </div>
            {/* Solo cuando la sala ya es del profesor: antes, el servidor no deja ver estos datos */}
            {!joined ? (
              <p className="p-3 text-sm text-ide-muted">{deniedReason ?? 'Abriendo la sala…'}</p>
            ) : sideTab === 'radar' ? (
              <RadarPanel radar={radar} />
            ) : (
              <Leaderboard room={room} students={students} />
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}
