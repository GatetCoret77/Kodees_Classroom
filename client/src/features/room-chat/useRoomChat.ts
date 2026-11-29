import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { RoomChatMessage, RoomChatRole, StudentAvatar } from '../../types'

const MAX_MESSAGES = 100

interface RoomChatState {
  messages: RoomChatMessage[]
  clientId: string | undefined
  error: string | null
  send: (content: string) => Promise<boolean>
}

export function useRoomChat(
  room: string,
  name: string,
  role: RoomChatRole,
  avatar: StudentAvatar | null,
): RoomChatState {
  const [messages, setMessages] = useState<RoomChatMessage[]>([])
  const [clientId, setClientId] = useState<string | undefined>(socket.id)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const joinRoom = () => {
      setClientId(socket.id)
      if (room.trim() && name.trim()) socket.emit('room-chat:join', { room, name, role, avatar })
    }
    const receiveHistory = ({ messages: history }: { messages: RoomChatMessage[] }) => {
      setMessages(history.slice(-MAX_MESSAGES))
    }
    const receiveMessage = (message: RoomChatMessage) => {
      setMessages((current) => [...current.filter((item) => item.id !== message.id), message].slice(-MAX_MESSAGES))
    }

    socket.on('connect', joinRoom)
    socket.on('room-chat:history', receiveHistory)
    socket.on('room-chat:message', receiveMessage)
    if (socket.connected) joinRoom()

    return () => {
      socket.off('connect', joinRoom)
      socket.off('room-chat:history', receiveHistory)
      socket.off('room-chat:message', receiveMessage)
    }
  }, [room, name, role, avatar])

  const send = async (content: string): Promise<boolean> => {
    const trimmed = content.trim()
    if (!trimmed) return false
    setError(null)
    try {
      const result = await socket.timeout(5_000).emitWithAck('room-chat:send', { content: trimmed })
      if (result.sent) return true
      setError('No se ha podido enviar el mensaje.')
    } catch {
      setError('No se ha podido conectar con el chat. Vuelve a intentarlo.')
    }
    return false
  }

  return { messages, clientId, error, send }
}