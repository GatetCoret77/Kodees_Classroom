from fastapi import APIRouter, HTTPException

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

router = APIRouter(prefix="/api/teacher", tags=["teacher"])


@router.post("/assistant")
async def post_assistant_message(request: AssistantRequest) -> AssistantReply:
    try:
        return await ask_teacher_assistant(request)
    except AssistantUnavailableError as error:
        raise HTTPException(status_code=503, detail=f"L'assistent no respon: {error}") from error


@router.post("/exercise/prepare")
async def post_prepare_exercise(request: ExercisePrepareRequest) -> ExercisePrepareReply:
    try:
        return await prepare_exercise(request.files)
    except AssistantUnavailableError as error:
        raise HTTPException(status_code=503, detail=f"No s'ha pogut preparar: {error}") from error


@router.post("/exercise/tests")
async def post_exercise_tests(request: TestCasesRequest) -> TestCasesReply:
    try:
        return TestCasesReply(tests=await propose_test_cases(request.files))
    except AssistantUnavailableError as error:
        detail = f"No s'han pogut crear les proves: {error}"
        raise HTTPException(status_code=503, detail=detail) from error
