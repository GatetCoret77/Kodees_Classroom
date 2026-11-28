import { useEffect, useState } from 'react'
import { socket } from '../lib/socket'
import type { StudentState } from '../types'

export interface RoomStudents {
  students: StudentState[]
  /** El servidor ya ha aceptado al profesor en la sala (ha llegado el primer room:state) */
  joined: boolean
  /** Motivo si el servidor no deja entrar al profesor (sin sesión o la sala es de otro) */
  deniedReason: string | null
}

/** Alumnos conectados a la sala, en tiempo real. */
export function useRoomStudents(room: string): RoomStudents {
  const [students, setStudents] = useState<StudentState[]>([])
  const [joined, setJoined] = useState(false)
  const [deniedReason, setDeniedReason] = useState<string | null>(null)

  useEffect(() => {
    const onState = (state: { room: string; students: StudentState[] }) => {
      if (state.room !== room) return
      setStudents(state.students)
      setJoined(true)
    }
    const onDenied = (denied: { room: string; reason: string }) => {
      if (denied.room === room) setDeniedReason(denied.reason)
    }
    socket.on('room:state', onState)
    socket.on('room:denied', onDenied)
    socket.emit('teacher:join', { room })
    return () => {
      socket.off('room:state', onState)
      socket.off('room:denied', onDenied)
    }
  }, [room])

  return { students, joined, deniedReason }
}
