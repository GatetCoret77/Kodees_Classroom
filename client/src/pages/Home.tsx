import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HomeHeader from '../features/home/components/HomeHeader'
import StudentJoinCard from '../features/home/components/StudentJoinCard'

export default function Home() {
  const nav = useNavigate()
  const [selectedRole, setSelectedRole] = useState<'student' | null>(null)
  const createRoom = () => nav(`/teacher/ide?room=${Math.random().toString(36).slice(2, 6).toUpperCase()}`)
  const joinRoom = (room: string, name: string) => {
    nav(`/student?room=${encodeURIComponent(room)}&name=${encodeURIComponent(name)}`)
  }

  return (
    <main className="min-h-screen bg-[#fff9e8] text-[#25212d]">
      <HomeHeader />

      <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-4xl items-center justify-center px-6 py-10">
        {selectedRole === 'student' ? (
          <StudentJoinCard onJoin={joinRoom} onBack={() => setSelectedRole(null)} />
        ) : (
          <div className="w-full max-w-2xl text-center">
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#7952df]">Benvingut/da a classe!</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Qui ets avui?</h1>
            <p className="mt-3 text-lg font-medium text-[#61596b]">Tria com vols entrar a Kodee’s Classroom.</p>

            <div className="mt-9 grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSelectedRole('student')}
                className="group rounded-[28px] border-2 border-[#25212d] bg-[#8059e8] p-7 text-left text-white shadow-[0_8px_24px_-12px_rgba(37,33,45,0.4)] transition hover:-translate-y-1 hover:bg-[#7049d3] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffb95e]"
              >
                <span aria-hidden="true" className="grid size-14 place-items-center rounded-2xl bg-white/20 text-3xl">🎒</span>
                <span className="mt-5 block text-2xl font-black">Soc alumne/a</span>
                <span className="mt-1 block text-sm font-medium text-white/85">Tinc un codi per entrar a classe</span>
                <span aria-hidden="true" className="mt-5 block text-xl transition-transform group-hover:translate-x-1">→</span>
              </button>

              <button
                type="button"
                onClick={createRoom}
                className="group rounded-[28px] border-2 border-[#25212d] bg-[#ffdf68] p-7 text-left shadow-[0_8px_24px_-12px_rgba(37,33,45,0.4)] transition hover:-translate-y-1 hover:bg-[#ffcf42] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#7952df]"
              >
                <span aria-hidden="true" className="grid size-14 place-items-center rounded-2xl bg-white/55 text-3xl">🧑‍🏫</span>
                <span className="mt-5 block text-2xl font-black">Soc professor/a</span>
                <span className="mt-1 block text-sm font-medium text-[#4e4858]">Vull preparar la classe</span>
                <span aria-hidden="true" className="mt-5 block text-xl transition-transform group-hover:translate-x-1">→</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
