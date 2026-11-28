from fastapi import APIRouter, Depends, HTTPException

from ..models import (
    AssistantReply,
    AssistantRequest,
    ExercisePrepareReply,
    ExercisePrepareRequest,
    TestCasesReply,
    TestCasesRequest,
)
from ..services.exercise_prep import prepare_exercise
from ..services.test_cases import propose_test_cases
from ..services.teacher_assistant import AssistantUnavailableError, ask_teacher_assistant
from .teacher_auth import require_teacher

# Todas las rutas gastan la clave de OpenAI: solo para profesores con sesión iniciada
router = APIRouter(
    prefix="/api/teacher", tags=["teacher"], dependencies=[Depends(require_teacher)]
)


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


@router.post("/exercise/tests")
async def post_exercise_tests(request: TestCasesRequest) -> TestCasesReply:
    try:
        return TestCasesReply(tests=await propose_test_cases(request.files))
    except AssistantUnavailableError as error:
        detail = f"No se han podido crear las pruebas: {error}"
        raise HTTPException(status_code=503, detail=detail) from error
