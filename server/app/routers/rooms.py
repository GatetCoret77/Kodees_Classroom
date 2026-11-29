from fastapi import APIRouter, Depends, HTTPException

from ..models import LeaderboardRow, StudentExercise
from ..services.exercises import get_current_exercise, has_solved, to_public
from ..services.leaderboard import get_leaderboard
from ..services.rooms import is_room_owner, room_exists
from .teacher_auth import require_teacher

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.get("/{room}")
async def get_room(room: str) -> dict[str, str]:
    """El alumno comprueba el código antes de entrar: así ve el error si se ha equivocado."""
    if not await room_exists(room):
        raise HTTPException(status_code=404, detail="No existe ninguna clase con este código.")
    return {"code": room}


@router.get("/{room}/exercise")
async def get_room_exercise(room: str, student: str = "") -> StudentExercise | None:
    exercise = await get_current_exercise(room)
    if exercise is None:
        return None
    solved = bool(student) and await has_solved(room, student, exercise.id)
    return StudentExercise(**to_public(exercise).model_dump(), solved=solved)


@router.get("/{room}/leaderboard")
async def get_room_leaderboard(
    room: str, teacher: str = Depends(require_teacher)
) -> list[LeaderboardRow]:
    # Los alumnos solo ven la clasificación cuando el profesor la enseña (por Socket.IO)
    if not await is_room_owner(room, teacher):
        raise HTTPException(status_code=403, detail="Esta sala es de otro profesor.")
    return await get_leaderboard(room)
