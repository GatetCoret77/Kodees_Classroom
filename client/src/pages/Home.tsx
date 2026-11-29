import { useNavigate } from 'react-router-dom'
import TeacherAccount from '../features/auth/TeacherAccount'
import HomeHeader from '../features/home/components/HomeHeader'
import StudentJoinCard from '../features/home/components/StudentJoinCard'
import type { StudentAvatar } from '../types'

export default function Home() {
  const nav = useNavigate()
  // El profesor entra por su hub: desde allí edita sus tests o juega uno con la clase
  const createRoom = () => nav('/teacher/hub')
  const joinRoom = (room: string, name: string, avatar: StudentAvatar) => {
    const params = new URLSearchParams({ room, name, avatar })
    nav(`/student?${params}`)
  }

  return (
    <main className="min-h-screen bg-[#17171c] text-ide-text">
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
