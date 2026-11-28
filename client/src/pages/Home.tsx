import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TeacherAccount from '../features/auth/TeacherAccount'

export default function Home() {
  const nav = useNavigate()
  const [room, setRoom] = useState('')
  const [name, setName] = useState('')

  const newRoom = () => nav(`/teacher/ide?room=${Math.random().toString(36).slice(2, 6).toUpperCase()}`)

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-8 p-6">
      <h1 className="text-center text-4xl font-bold">Kodee Classroom</h1>

      <section className="rounded-2xl bg-white p-6 shadow">
        <h2 className="mb-3 font-semibold">Sóc alumne/a</h2>
        <input className="mb-2 w-full rounded-lg border p-2 uppercase" placeholder="Codi de la sala"
          value={room} onChange={(e) => setRoom(e.target.value.toUpperCase())} />
        <input className="mb-3 w-full rounded-lg border p-2" placeholder="El teu nom"
          value={name} onChange={(e) => setName(e.target.value)} />
        <button disabled={!room || !name}
          onClick={() => nav(`/student?room=${room}&name=${encodeURIComponent(name)}`)}
          className="w-full rounded-lg bg-indigo-600 p-2 font-semibold text-white disabled:opacity-40">
          Entrar
        </button>
      </section>

      <button onClick={newRoom} className="rounded-lg border border-slate-300 p-2 font-semibold">
        Sóc professor/a → crea una sala
      </button>
      <TeacherAccount />
    </main>
  )
}
