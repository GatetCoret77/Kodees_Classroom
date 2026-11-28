import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { socket } from '../lib/socket'
import type { StudentState } from '../types'

export default function Teacher() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const [students, setStudents] = useState<StudentState[]>([])

  useEffect(() => {
    const onState = (p: { students: StudentState[] }) => setStudents(p.students)
    socket.on('room:state', onState)
    socket.emit('teacher:join', { room })
    return () => { socket.off('room:state', onState) }
  }, [room])

  return (
    <main className="p-6">
      <header className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Panel del profesor</h1>
        <p className="text-lg">Sala: <span className="font-mono text-3xl font-bold text-indigo-600">{room}</span></p>
      </header>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-slate-500">{students.length} alumnos conectados</p>
        <Link to="/teacher/ide" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
          Preparar ejercicio con IA
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {students.map((s) => (
          <div key={s.id} className="rounded-xl bg-white p-4 shadow">
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-slate-500">{s.status} · {s.attempts} intentos</p>
          </div>
        ))}
      </div>
    </main>
  )
}
