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
