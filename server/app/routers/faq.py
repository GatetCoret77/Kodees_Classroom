from fastapi import APIRouter

from ..models import FaqItem
from ..services.faq import load_faq

router = APIRouter(prefix="/api/faq", tags=["faq"])


@router.get("")
async def get_faq() -> list[FaqItem]:
    return load_faq()
