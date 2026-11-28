from fastapi import APIRouter

from ..models import Exercise, LeaderboardRow
from ..services.exercises import get_current_exercise, to_public
from ..services.leaderboard import get_leaderboard

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.get("/{room}/exercise")
async def get_room_exercise(room: str) -> Exercise:
    return to_public(get_current_exercise(room))


@router.get("/{room}/leaderboard")
async def get_room_leaderboard(room: str) -> list[LeaderboardRow]:
    return get_leaderboard(room)
