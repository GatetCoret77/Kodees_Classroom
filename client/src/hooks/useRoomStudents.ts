import { useEffect, useState } from 'react'
import { socket } from '../lib/socket'
import type { StudentState } from '../types'

/** Alumnos conectados a la sala, en tiempo real. */
export function useRoomStudents(room: string): StudentState[] {
  const [students, setStudents] = useState<StudentState[]>([])

  useEffect(() => {
    const onState = (state: { students: StudentState[] }) => setStudents(state.students)
    socket.on('room:state', onState)
    socket.emit('teacher:join', { room })
    return () => {
      socket.off('room:state', onState)
    }
  }, [room])

  return students
}
