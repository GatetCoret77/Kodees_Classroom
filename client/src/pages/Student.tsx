import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import StudentIde from '../features/ide/StudentIde'
import { socket } from '../lib/socket'

const DEFAULT_LEVEL_ID = 'average'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const levelId = params.get('level') ?? DEFAULT_LEVEL_ID

  useEffect(() => {
    socket.emit('student:join', { room, name })
  }, [room, name])

  return <StudentIde levelId={levelId} />
}
