import { Link } from 'react-router-dom'
import { useRoomStudents } from '../../../hooks/useRoomStudents'
import StudentGrid from './StudentGrid'

interface TeacherDashboardProps {
  room: string
}

export default function TeacherDashboard({ room }: TeacherDashboardProps) {
  const students = useRoomStudents(room)

  return (
    <main className="p-6">
      <header className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Panel del profesor</h1>
        <p className="text-lg">
          Sala: <span className="font-mono text-3xl font-bold text-indigo-600">{room}</span>
        </p>
      </header>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-slate-500">{students.length} alumnos conectados</p>
        <Link
          to={`/teacher/ide?room=${encodeURIComponent(room)}`}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
        >
          Volver al IDE
        </Link>
      </div>

      <StudentGrid students={students} />
    </main>
  )
}
