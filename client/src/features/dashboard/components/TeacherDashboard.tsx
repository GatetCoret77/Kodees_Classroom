import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRoomStudents } from '../../../hooks/useRoomStudents'
import RoomChatPanel from '../../room-chat/components/RoomChatPanel'
import StudentGrid from './StudentGrid'

interface TeacherDashboardProps {
  room: string
}

export default function TeacherDashboard({ room }: TeacherDashboardProps) {
  const { students, deniedReason } = useRoomStudents(room)
  const [chatMinimized, setChatMinimized] = useState(false)

  return (
    <div className="flex h-screen">
      <div className={`shrink-0 ${chatMinimized ? 'w-14' : 'w-80'}`}>
        <RoomChatPanel
          room={room}
          name="Professor"
          role="teacher"
          minimized={chatMinimized}
          onToggleMinimized={() => setChatMinimized((minimized) => !minimized)}
        />
      </div>
      <main className="min-w-0 flex-1 overflow-y-auto p-6">
        <header className="mb-6 flex items-baseline justify-between">
          <h1 className="text-2xl font-bold">Tauler del professor</h1>
          <p className="text-lg">
            Sala: <span className="font-mono text-3xl font-bold text-indigo-600">{room}</span>
          </p>
        </header>

        {deniedReason ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
            {deniedReason}
          </p>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-slate-500">{students.length} alumnes connectats</p>
              <Link
                to={`/teacher/ide?room=${encodeURIComponent(room)}`}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
              >
                Torna a l'IDE
              </Link>
            </div>
            <StudentGrid students={students} />
          </>
        )}
      </main>
    </div>
  )
}
