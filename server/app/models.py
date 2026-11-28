# Debe mantenerse en sincronía con client/src/types.ts
from typing import Literal

from pydantic import BaseModel, Field

StudentStatus = Literal["idle", "working", "stuck", "solved"]


class StudentState(BaseModel):
    id: str
    name: str
    levelId: str | None = None
    status: StudentStatus = "idle"
    attempts: int = 0
    hintsUsed: int = 0


class HintRevealPayload(BaseModel):
    levelId: str
    hintsUsed: int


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


class Exercise(BaseModel):
    """Lo que recibe el alumno. Nunca incluye la salida esperada."""

    id: str
    title: str
    files: list[CodeFile]
    hints: list[str]


class StudentExercise(Exercise):
    """Ejercicio actual visto por un alumno concreto."""

    solved: bool


class ExerciseDefinition(Exercise):
    """Ejercicio completo, tal como se guarda en el servidor."""

    expected_output: str | None = None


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


class AttemptPayload(BaseModel):
    exerciseId: str
    files: list[CodeFile] = Field(max_length=10)
    output: str = Field(max_length=20_000)
    # El programa ha acabado con una excepción
    failed: bool


class AttemptResult(BaseModel):
    # False si el ejercicio no tiene salida esperada y no se puede corregir solo
    checked: bool
    success: bool


class LeaderboardRow(BaseModel):
    student: str
    solved: int
    hintsUsed: int
    attempts: int
