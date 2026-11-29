// Tipos compartidos entre client y server.

export type StudentStatus = 'idle' | 'working' | 'stuck' | 'solved'
export type AvatarColor = 'pink' | 'blue' | 'green' | 'yellow' | 'purple'
export type AvatarExpression = 'playful' | 'bright' | 'calm' | 'curious' | 'happy'
export type StudentAvatar =
  | 'aina'
  | 'alba'
  | 'biel'
  | 'jordi'
  | 'laia'
  | 'nuria'
  | 'pau'
  | `kodee_${AvatarColor}_${AvatarExpression}`

export interface StudentState {
  id: string
  name: string
  avatar: StudentAvatar | null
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

export type RoomChatRole = 'student' | 'teacher'

export interface RoomChatMessage {
  id: string
  senderId: string
  sender: string
  avatar: StudentAvatar | null
  role: RoomChatRole
  content: string
  sentAt: string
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

/** Sustituye el valor de una variable de primer nivel del programa (p. ej. notes = [5, 5]) */
export interface TestAssignment {
  variable: string
  /** Literal de Python, como texto */
  value: string
}

/** Una prueba sin su resultado: es lo único que llega al alumno */
export interface TestInput {
  name: string
  assignments: TestAssignment[]
}

export interface TestCase extends TestInput {
  expectedOutput: string
}

export interface TestOutput {
  output: string
  /** El programa ha fallado o no ha acabado */
  failed: boolean
}

export interface TestResult {
  name: string
  passed: boolean
}

/** Lo que recibe el alumno. Nunca incluye la salida esperada. */
export interface Exercise {
  id: string
  title: string
  files: CodeFile[]
  hints: string[]
  /** Pruebas que se ejecutan al comprobar (la primera son los datos del enunciado) */
  tests: TestInput[]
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

export interface TestCasesReply {
  /** Pruebas extra propuestas por la IA, sin resultado */
  tests: TestInput[]
}

export interface AttemptPayload {
  exerciseId: string
  files: CodeFile[]
  output: string
  /** El programa ha acabado con una excepción */
  failed: boolean
  /** Una salida por prueba del ejercicio, en el mismo orden */
  testOutputs: TestOutput[]
}

export interface AttemptResult {
  /** false si el ejercicio no tiene salida esperada y no se puede corregir solo */
  checked: boolean
  success: boolean
  testResults: TestResult[]
}

export interface LeaderboardRow {
  student: string
  avatar: StudentAvatar | null
  solved: number
  hintsUsed: number
  attempts: number
  score: number
}

// --- Hub del profesor: tests guardados (espejo de models.py) ---

export interface QuizSummary {
  id: string
  title: string
  problemCount: number
  updatedAt: string
}

/** Problema tal como lo ve el profesor al editar (sin las salidas esperadas) */
export interface QuizProblem {
  id: string
  title: string
  files: CodeFile[]
  hints: string[]
  testNames: string[]
  /** false si se guardó sin IA: se envía igual, pero no se corrige automáticamente */
  autoChecked: boolean
}

export interface Quiz {
  id: string
  title: string
  problems: QuizProblem[]
}

/** Problema ya preparado en el navegador del profesor (pistas, pruebas y salidas) */
export interface QuizProblemPayload {
  title: string
  files: CodeFile[]
  hints: string[]
  expectedOutput: string | null
  testCases: TestCase[]
}

// --- Radar de errores (solo lo ve el profesor; espejo de models.py) ---

export interface RadarGroup {
  id: string
  label: string
  /** Alumnos que siguen atascados en este error */
  students: string[]
}

export interface RadarState {
  exerciseId: string | null
  groups: RadarGroup[]
}

export interface ClientToServer {
  'teacher:join': (p: { room: string }) => void
  'student:join': (p: { room: string; name: string; avatar: StudentAvatar | null }) => void
  'room-chat:join': (p: { room: string; name: string; avatar: StudentAvatar | null; role: RoomChatRole }) => void
  'room-chat:send': (p: { content: string }, ack: (r: { sent: boolean }) => void) => void
  // hintsUsed = total de pistas abiertas en el problema (no la posición de la última)
  'hint:reveal': (p: { levelId: string; hintsUsed: number }) => void
  /** Modo jugar: envía un problema de un test guardado, sin volver a prepararlo */
  'quiz:send-problem': (p: { room: string; quizId: string; problemId: string }, ack: (r: { exerciseId?: string; error?: string }) => void) => void
  'radar:request': (p: { room: string }, ack: (r: RadarState | { error: string }) => void) => void
  /** Envía a los alumnos de un grupo una pista escrita por la IA para su error */
  'radar:hint-group': (p: { room: string; groupId: string }, ack: (r: { sent?: number; hint?: string; error?: string }) => void) => void
  'exercise:attempt': (p: AttemptPayload, ack: (r: AttemptResult) => void) => void
  /** El profesor termina la sesión: los alumnos ven la clasificación final */
  'session:end': (p: { room: string }) => void
}

export interface ServerToClient {
  'room:state': (p: { room: string; students: StudentState[] }) => void
  'radar:update': (p: RadarState) => void
  /** Pista que el profesor envía desde el radar a los alumnos con un mismo error */
  'hint:teacher': (p: { text: string }) => void
  'room-chat:history': (p: { messages: RoomChatMessage[] }) => void
  'room-chat:message': (p: RoomChatMessage) => void
  /** El profesor no puede entrar en la sala (sin sesión o es de otro profesor) */
  'room:denied': (p: { room: string; reason: string }) => void
  'exercise:assigned': (p: Exercise) => void
  'leaderboard:show': (p: { rows: LeaderboardRow[] }) => void
}
