// Tipos compartidos entre client y server.

export type StudentStatus = 'idle' | 'working' | 'stuck' | 'solved'

export interface StudentState {
  id: string
  name: string
  levelId: string | null
  status: StudentStatus
  attempts: number
}

export interface ClientToServer {
  'teacher:join': (p: { room: string }) => void
  'student:join': (p: { room: string; name: string }) => void
}

export interface ServerToClient {
  'room:state': (p: { room: string; students: StudentState[] }) => void
}
