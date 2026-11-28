import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { socket } from '../lib/socket'

export default function Student() {
  const [params] = useSearchParams()
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''

  useEffect(() => {
    socket.emit('student:join', { room, name })
  }, [room, name])

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Hola, {name} 👋</h1>
      <p className="text-slate-500">Sala {room}. Aquí irá el modo visual (Blockly + robot).</p>
    </main>
  )
}
