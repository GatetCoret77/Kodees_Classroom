from fastapi import APIRouter, HTTPException

from ..models import (
    AssistantReply,
    AssistantRequest,
    ExercisePrepareReply,
    ExercisePrepareRequest,
)
from ..services.exercise_prep import prepare_exercise
from ..services.teacher_assistant import AssistantUnavailableError, ask_teacher_assistant

router = APIRouter(prefix="/api/teacher", tags=["teacher"])


@router.post("/assistant")
async def post_assistant_message(request: AssistantRequest) -> AssistantReply:
    try:
        return await ask_teacher_assistant(request)
    except AssistantUnavailableError as error:
        raise HTTPException(status_code=503, detail=f"El asistente no responde: {error}") from error


@router.post("/exercise/prepare")
async def post_prepare_exercise(request: ExercisePrepareRequest) -> ExercisePrepareReply:
    try:
        return await prepare_exercise(request.files)
    except AssistantUnavailableError as error:
        raise HTTPException(status_code=503, detail=f"No se ha podido preparar: {error}") from error
