# Debe mantenerse en sincronía con client/src/types.ts
from typing import Literal

from pydantic import BaseModel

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
