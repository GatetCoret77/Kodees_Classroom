from fastapi import APIRouter

from ..models import LeaderboardRow, StudentExercise
from ..services.exercises import get_current_exercise, has_solved, to_public
from ..services.leaderboard import get_leaderboard

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.get("/{room}/exercise")
async def get_room_exercise(room: str, student: str = "") -> StudentExercise:
    exercise = await get_current_exercise(room)
    solved = bool(student) and await has_solved(room, student, exercise.id)
    return StudentExercise(**to_public(exercise).model_dump(), solved=solved)


@router.get("/{room}/leaderboard")
async def get_room_leaderboard(room: str) -> list[LeaderboardRow]:
    return await get_leaderboard(room)
