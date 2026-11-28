from fastapi import APIRouter, HTTPException

from ..models import AssistantReply, AssistantRequest
from ..services.teacher_assistant import AssistantUnavailableError, ask_teacher_assistant

router = APIRouter(prefix="/api/teacher/assistant", tags=["teacher"])


@router.post("")
async def post_assistant_message(request: AssistantRequest) -> AssistantReply:
    try:
        return await ask_teacher_assistant(request)
    except AssistantUnavailableError as error:
        raise HTTPException(status_code=503, detail=f"El asistente no responde: {error}") from error
