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


class Level(BaseModel):
    id: str
    title: str
    hints: list[str]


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
