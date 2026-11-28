from fastapi import APIRouter, HTTPException

from ..models import Level
from ..services.levels import load_level

router = APIRouter(prefix="/api/levels", tags=["levels"])


@router.get("/{level_id}")
async def get_level(level_id: str) -> Level:
    level = load_level(level_id)
    if level is None:
        raise HTTPException(status_code=404, detail=f"No existeix el problema '{level_id}'")
    return level
