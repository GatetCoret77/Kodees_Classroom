// Tipos compartidos entre client y server.

export type StudentStatus = 'idle' | 'working' | 'stuck' | 'solved'

export interface StudentState {
  id: string
  name: string
  levelId: string | null
  status: StudentStatus
  attempts: number
  hintsUsed: number
}

export interface Level {
  id: string
  title: string
  hints: string[]
}

export interface FaqItem {
  question: string
  answer: string
  code: string | null
}

// --- Ficheros de código y asistente del profesor (REST, espejo de models.py) ---

export interface CodeFile {
  name: string
  content: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface CodeError {
  file: string
  line: number
  message: string
}

export interface AssistantReply {
  reply: string
  /** Vacío si el asistente no ha cambiado el código */
  files: CodeFile[]
  errors: CodeError[]
}

export interface ClientToServer {
  'teacher:join': (p: { room: string }) => void
  'student:join': (p: { room: string; name: string }) => void
  // hintsUsed = total de pistas abiertas en el problema (no la posición de la última)
  'hint:reveal': (p: { levelId: string; hintsUsed: number }) => void
}

export interface ServerToClient {
  'room:state': (p: { room: string; students: StudentState[] }) => void
}
