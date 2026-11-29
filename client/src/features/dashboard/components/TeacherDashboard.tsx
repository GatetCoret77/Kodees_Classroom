import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { StudentAvatar } from '../../../types'
import { useRoomStudents } from '../../../hooks/useRoomStudents'
import RoomChatPanel from '../../room-chat/components/RoomChatPanel'
import StudentGrid from './StudentGrid'

interface TeacherDashboardProps {
  room: string
  avatar?: StudentAvatar | null
}

export default function TeacherDashboard({ room, avatar = null }: TeacherDashboardProps) {
  const { students, deniedReason } = useRoomStudents(room)
  const [chatMinimized, setChatMinimized] = useState(false)

  return (
    <div className="flex h-screen bg-[#17171c] text-ide-text">
      <div className={`shrink-0 ${chatMinimized ? 'w-14' : 'w-80'}`}>
        <RoomChatPanel
          room={room}
          name="Profesor"
          avatar={avatar}
          role="teacher"
          minimized={chatMinimized}
          onToggleMinimized={() => setChatMinimized((minimized) => !minimized)}
        />
      </div>
      <main className="min-w-0 flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex items-center justify-between gap-6 rounded-3xl border border-ide-border bg-ide-panel px-7 py-6">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-ide-accent">AULA EN DIRECTO</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Panel del profesor</h1>
          </div>
          <p className="rounded-2xl border border-ide-border bg-ide-bg px-5 py-3 text-right text-xs text-ide-muted">
            Código de sala
            <span className="mt-0.5 block font-mono text-2xl font-bold tracking-[0.16em] text-ide-text">{room}</span>
          </p>
        </header>

        {deniedReason ? (
          <p role="alert" className="rounded-2xl border border-ide-error/30 bg-ide-error/10 p-4 text-ide-error">
            {deniedReason}
          </p>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="rounded-xl border border-ide-border bg-ide-panel px-4 py-2 text-sm text-ide-muted">
                <span className="font-semibold text-ide-text">{students.length}</span> alumnos conectados
              </p>
              <Link
                to="/teacher/hub"
                className="rounded-xl border border-ide-border bg-ide-panel px-4 py-2.5 text-sm font-semibold text-ide-text transition hover:border-ide-accent/70 hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent"
              >
                Volver a mis tests
              </Link>
            </div>
            <StudentGrid students={students} />
          </>
        )}
      </main>
    </div>
  )
}
