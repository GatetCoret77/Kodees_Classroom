import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import RoomChatPanel from '../features/room-chat/components/RoomChatPanel'
import PlayControl from '../features/teacher-ide/components/PlayControl'

/** Código de sala corto y fácil de dictar (sin 0/O ni 1/I para no confundirlos). */
function newRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

/** Modo jugar de un test. El código de sala va en la URL para que recargar no cree otra sala. */
export default function QuizPlay() {
  const { quizId = '' } = useParams()
  const [params] = useSearchParams()
  const location = useLocation()
  const room = params.get('room')
  if (!room) return <Navigate to={`${location.pathname}?room=${newRoomCode()}`} replace />

  return (
    <PlayControl
      quizId={quizId}
      room={room}
      renderChat={(controls) => <RoomChatPanel room={room} name="Professor" role="teacher" {...controls} />}
    />
  )
}
