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

// --- Ejercicios y clasificación (espejo de models.py) ---

/** Lo que recibe el alumno. Nunca incluye la salida esperada. */
export interface Exercise {
  id: string
  title: string
  files: CodeFile[]
  hints: string[]
}

/** Ejercicio actual visto por un alumno concreto */
export interface StudentExercise extends Exercise {
  solved: boolean
}

export interface ExercisePrepareReply {
  title: string
  hints: string[]
  /** null si no hay IA: el ejercicio se envía sin corrección automática */
  solutionFiles: CodeFile[] | null
}

export interface ExercisePublishPayload {
  room: string
  title: string
  files: CodeFile[]
  hints: string[]
  expectedOutput: string | null
}

export interface AttemptPayload {
  exerciseId: string
  files: CodeFile[]
  output: string
  /** El programa ha acabado con una excepción */
  failed: boolean
}

export interface AttemptResult {
  /** false si el ejercicio no tiene salida esperada y no se puede corregir solo */
  checked: boolean
  success: boolean
}

export interface LeaderboardRow {
  student: string
  solved: number
  hintsUsed: number
  attempts: number
}

export interface ClientToServer {
  'teacher:join': (p: { room: string }) => void
  'student:join': (p: { room: string; name: string }) => void
  // hintsUsed = total de pistas abiertas en el problema (no la posición de la última)
  'hint:reveal': (p: { levelId: string; hintsUsed: number }) => void
  'exercise:publish': (p: ExercisePublishPayload, ack: (r: { exerciseId: string }) => void) => void
  'exercise:attempt': (p: AttemptPayload, ack: (r: AttemptResult) => void) => void
  /** El profesor termina la sesión: los alumnos ven la clasificación final */
  'session:end': (p: { room: string }) => void
}

export interface ServerToClient {
  'room:state': (p: { room: string; students: StudentState[] }) => void
  'exercise:assigned': (p: Exercise) => void
  'leaderboard:show': (p: { rows: LeaderboardRow[] }) => void
}
