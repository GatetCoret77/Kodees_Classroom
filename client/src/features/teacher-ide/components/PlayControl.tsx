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
    <div className="flex h-screen bg-[#100e14] text-[#f7f5fa]">
      <div className={`shrink-0 ${chatMinimized ? 'w-14' : 'w-80'}`}>
        {renderChat({ minimized: chatMinimized, onToggleMinimized: () => setChatMinimized((minimized) => !minimized) })}
      </div>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-6 py-3">
          <div className="min-w-0">
            <Link to="/teacher/hub" className="text-xs text-[#a5a0ad] hover:text-white">
              ← Mis tests
            </Link>
            <h1 className="truncate text-lg font-semibold">{session.quiz?.title ?? 'Test'}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-sm">
            <span className="text-[#a5a0ad]">
              {students.length === 1 ? '1 alumno conectado' : `${students.length} alumnos conectados`}
            </span>
            <Link
              to={`/teacher/hub/${quizId}/edit`}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-white transition hover:border-[#9b7af0] hover:bg-white/5"
            >
              ✎ Editar
            </Link>
            <Link
              to={`/teacher?room=${encodeURIComponent(room)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 px-3 py-1.5 text-white transition hover:border-[#9b7af0] hover:bg-white/5"
            >
              Panel de alumnos ↗
            </Link>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(320px,2fr)] gap-6 p-6">
          <div className="flex min-h-0 flex-col gap-5">
            <section aria-label="Código de la sala" className="rounded-2xl border border-white/10 bg-[#18151f] px-6 py-5">
              <p className="text-sm text-[#a5a0ad]">
                Los alumnos entran en <span className="font-semibold text-white">{window.location.host}</span> con el código
              </p>
              <p className="mt-1 font-mono text-6xl font-bold tracking-[0.2em] text-white">{room}</p>
              {deniedReason && <p role="alert" className="mt-3 text-sm text-[#ff9b9b]">{deniedReason}</p>}
            </section>
            <PlayProblemList session={session} />
          </div>

          <aside aria-label="La clase en directo" className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-ide-border bg-ide-panel">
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
