# Debe mantenerse en sincronía con client/src/types.ts
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

StudentStatus = Literal["idle", "working", "stuck", "solved"]
StudentAvatar = Annotated[
    str,
    StringConstraints(
        pattern=(
            r"^(?:aina|alba|biel|jordi|laia|nuria|pau|"
            r"kodee_(?:pink|blue|green|yellow|purple)_"
            r"(?:playful|bright|calm|curious|happy))$"
        )
    ),
]


class StudentState(BaseModel):
    id: str
    name: str
    avatar: StudentAvatar | None = None
    levelId: str | None = None
    status: StudentStatus = "idle"
    attempts: int = 0
    hintsUsed: int = 0


class HintRevealPayload(BaseModel):
    levelId: str
    hintsUsed: int


class StudentJoinPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    avatar: StudentAvatar | None = None


class FaqItem(BaseModel):
    question: str
    answer: str
    code: str | None = None


class CodeFile(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    content: str = Field(max_length=20_000)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4_000)


class RoomChatJoinPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    role: Literal["student", "teacher"]
    avatar: StudentAvatar | None = None


class RoomChatSendPayload(BaseModel):
    content: str = Field(min_length=1, max_length=500)


class RoomChatMessage(BaseModel):
    id: str
    senderId: str
    sender: str
    role: Literal["student", "teacher"]
    avatar: StudentAvatar | None = None
    content: str
    sentAt: str


class AssistantRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)
    files: list[CodeFile] = Field(max_length=10)


class CodeError(BaseModel):
    file: str
    line: int
    message: str


class AssistantReply(BaseModel):
    reply: str
    # Vacío si el asistente no ha cambiado el código
    files: list[CodeFile]
    errors: list[CodeError]


class TestAssignment(BaseModel):
    """Sustituye el valor de una variable de primer nivel del programa (p. ej. notes = [5, 5])."""

    variable: str = Field(min_length=1, max_length=50)
    # Literal de Python, como texto
    value: str = Field(min_length=1, max_length=2_000)


class TestInput(BaseModel):
    """Una prueba sin su resultado: es lo único que llega al alumno."""

    name: str = Field(min_length=1, max_length=80)
    assignments: list[TestAssignment] = Field(max_length=10)


class TestCase(TestInput):
    expectedOutput: str = Field(max_length=20_000)


class TestOutput(BaseModel):
    output: str = Field(max_length=20_000)
    # El programa ha fallado o no ha acabado
    failed: bool


class TestResult(BaseModel):
    name: str
    passed: bool


class Exercise(BaseModel):
    """Lo que recibe el alumno. Nunca incluye la salida esperada."""

    id: str
    title: str
    files: list[CodeFile]
    hints: list[str]
    # Pruebas que el alumno ejecuta al comprobar (la primera son los datos del enunciado)
    tests: list[TestInput] = []


class StudentExercise(Exercise):
    """Ejercicio actual visto por un alumno concreto."""

    solved: bool


class ExerciseDefinition(Exercise):
    """Ejercicio completo, tal como se guarda en el servidor."""

    expected_output: str | None = None
    test_cases: list[TestCase] = []


class ExercisePrepareRequest(BaseModel):
    files: list[CodeFile] = Field(min_length=1, max_length=10)


class ExercisePrepareReply(BaseModel):
    title: str
    hints: list[str]
    # Versión corregida: el navegador del profesor la ejecuta para saber la salida esperada.
    # None si no hay IA: el ejercicio se envía, pero sin corrección automática.
    solutionFiles: list[CodeFile] | None


class ExercisePublishPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)
    title: str = Field(min_length=1, max_length=120)
    files: list[CodeFile] = Field(min_length=1, max_length=10)
    hints: list[str] = Field(max_length=10)
    expectedOutput: str | None = Field(default=None, max_length=20_000)
    testCases: list[TestCase] = Field(default=[], max_length=12)


class TestCasesRequest(BaseModel):
    files: list[CodeFile] = Field(min_length=1, max_length=10)


class TestCasesReply(BaseModel):
    # Pruebas extra propuestas por la IA, sin resultado: el navegador del profesor lo calcula
    tests: list[TestInput]


class AttemptPayload(BaseModel):
    exerciseId: str
    files: list[CodeFile] = Field(max_length=10)
    output: str = Field(max_length=20_000)
    # El programa ha acabado con una excepción
    failed: bool
    # Una salida por prueba del ejercicio, en el mismo orden
    testOutputs: list[TestOutput] = Field(default=[], max_length=12)


class AttemptResult(BaseModel):
    # False si el ejercicio no tiene salida esperada y no se puede corregir solo
    checked: bool
    success: bool
    testResults: list[TestResult] = []


class LeaderboardRow(BaseModel):
    student: str
    avatar: StudentAvatar | None = None
    solved: int
    hintsUsed: int
    attempts: int
    score: int


# --- Hub del profesor: tests guardados ---


class QuizSummary(BaseModel):
    id: str
    title: str
    problemCount: int
    updatedAt: str


class QuizProblem(BaseModel):
    """Problema tal como lo ve el profesor al editar (sin las salidas esperadas)."""

    id: str
    title: str
    files: list[CodeFile]
    hints: list[str]
    testNames: list[str]
    # False si se guardó sin IA: se envía igual, pero no se corrige automáticamente
    autoChecked: bool


class Quiz(BaseModel):
    id: str
    title: str
    problems: list[QuizProblem]


class QuizTitlePayload(BaseModel):
    title: str = Field(min_length=1, max_length=120)


class QuizProblemPayload(BaseModel):
    """Problema ya preparado en el navegador del profesor (pistas, pruebas y salidas)."""

    title: str = Field(min_length=1, max_length=120)
    files: list[CodeFile] = Field(min_length=1, max_length=10)
    hints: list[str] = Field(max_length=10)
    expectedOutput: str | None = Field(default=None, max_length=20_000)
    testCases: list[TestCase] = Field(default=[], max_length=12)


class QuizOrderPayload(BaseModel):
    problemIds: list[str] = Field(max_length=100)


class QuizSendPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)
    quizId: str
    problemId: str


# --- Radar de errores (solo lo ve el profesor) ---


class RadarGroup(BaseModel):
    id: str
    label: str
    # Alumnos que siguen atascados en este error (su último intento fallido es de este grupo)
    students: list[str]


class RadarState(BaseModel):
    exerciseId: str | None
    groups: list[RadarGroup]


class RadarRoomPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)


class RadarHintPayload(BaseModel):
    room: str = Field(min_length=1, max_length=20)
    groupId: str
