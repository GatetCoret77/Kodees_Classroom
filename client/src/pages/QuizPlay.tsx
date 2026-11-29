import { useAuth0 } from '@auth0/auth0-react'
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { auth0Config } from '../features/auth/authConfig'
import RoomChatPanel from '../features/room-chat/components/RoomChatPanel'
import PlayControl from '../features/teacher-ide/components/PlayControl'
import type { StudentAvatar } from '../types'
import { DEMO_TEACHER_AVATAR_SUBJECT, getSavedTeacherAvatar } from '../lib/studentProfiles'

/** Código de sala corto y fácil de dictar (sin 0/O ni 1/I para no confundirlos). */
function newRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

/** Modo jugar de un test. El código de sala va en la URL para que recargar no cree otra sala. */
export default function QuizPlay() {
  return auth0Config
    ? <Auth0QuizPlay />
    : <QuizPlayContent avatar={getSavedTeacherAvatar(DEMO_TEACHER_AVATAR_SUBJECT)} />
}

function Auth0QuizPlay() {
  const { user } = useAuth0()
  return <QuizPlayContent avatar={getSavedTeacherAvatar(user?.sub)} />
}

function QuizPlayContent({ avatar }: { avatar: StudentAvatar | null }) {
  const { quizId = '' } = useParams()
  const [params] = useSearchParams()
  const location = useLocation()
  const room = params.get('room')
  if (!room) return <Navigate to={`${location.pathname}?room=${newRoomCode()}`} replace />

  return (
    <PlayControl
      quizId={quizId}
      room={room}
      renderChat={(controls) => <RoomChatPanel room={room} name="Profesor" avatar={avatar} role="teacher" {...controls} />}
    />
  )
}
