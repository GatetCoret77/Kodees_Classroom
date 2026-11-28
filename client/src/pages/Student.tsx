import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Ide from '../features/ide/Ide'
import { SAMPLE_FILES } from '../features/ide/sampleFiles'
import { useWorkspace } from '../features/ide/useWorkspace'
import TutorPanel from '../features/tutor/components/TutorPanel'
import { socket } from '../lib/socket'

const DEFAULT_LEVEL_ID = 'average'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  const levelId = params.get('level') ?? DEFAULT_LEVEL_ID
  const workspace = useWorkspace(SAMPLE_FILES)

  useEffect(() => {
    socket.emit('student:join', { room, name })
  }, [room, name])

  return <Ide workspace={workspace} renderSidePanel={(controls) => <TutorPanel levelId={levelId} {...controls} />} />
}
