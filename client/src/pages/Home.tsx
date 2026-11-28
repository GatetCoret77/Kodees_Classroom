import { useNavigate } from 'react-router-dom'
import TeacherAccount from '../features/auth/TeacherAccount'
import HomeHeader from '../features/home/components/HomeHeader'
import StudentJoinCard from '../features/home/components/StudentJoinCard'

export default function Home() {
  const nav = useNavigate()
  const createRoom = () => nav(`/teacher/ide?room=${Math.random().toString(36).slice(2, 6).toUpperCase()}`)
  const joinRoom = (room: string, name: string, profileImage: string) => {
    const params = new URLSearchParams({ room, name, avatar: profileImage })
    nav(`/student?${params}`)
  }

  return (
    <main className="min-h-screen bg-[#100e14] text-[#f7f5fa]">
      <HomeHeader onCreateRoom={createRoom} />

      <section className="mx-auto flex min-h-[calc(100vh-77px)] max-w-6xl items-center justify-center px-6 py-10">
        <div className="flex w-full flex-col items-center justify-center gap-4">
          <StudentJoinCard onJoin={joinRoom} />
          <TeacherAccount />
        </div>
      </section>
    </main>
  )
}
