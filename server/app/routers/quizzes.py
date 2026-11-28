from fastapi import APIRouter, Depends, HTTPException

from ..models import Quiz, QuizOrderPayload, QuizProblemPayload, QuizSummary, QuizTitlePayload
from ..services import quizzes
from .teacher_auth import require_teacher

# Hub del profesor. Cada profesor solo ve y toca sus tests: si no es suyo, es "no existe" (404).
router = APIRouter(prefix="/api/teacher/quizzes", tags=["quizzes"])

NOT_FOUND = "No se ha encontrado el test."


def ensure_found(found: object) -> None:
    if not found:
        raise HTTPException(status_code=404, detail=NOT_FOUND)


async def load_quiz(teacher: str, quiz_id: str) -> Quiz:
    quiz = await quizzes.get_quiz(teacher, quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail=NOT_FOUND)
    return quiz


@router.get("")
async def list_my_quizzes(teacher: str = Depends(require_teacher)) -> list[QuizSummary]:
    return await quizzes.list_quizzes(teacher)


@router.post("")
async def create_quiz(payload: QuizTitlePayload, teacher: str = Depends(require_teacher)) -> Quiz:
    return await quizzes.create_quiz(teacher, payload.title)


@router.get("/{quiz_id}")
async def get_quiz(quiz_id: str, teacher: str = Depends(require_teacher)) -> Quiz:
    return await load_quiz(teacher, quiz_id)


@router.patch("/{quiz_id}")
async def rename_quiz(
    quiz_id: str, payload: QuizTitlePayload, teacher: str = Depends(require_teacher)
) -> None:
    ensure_found(await quizzes.rename_quiz(teacher, quiz_id, payload.title))


@router.delete("/{quiz_id}")
async def delete_quiz(quiz_id: str, teacher: str = Depends(require_teacher)) -> None:
    ensure_found(await quizzes.delete_quiz(teacher, quiz_id))


@router.post("/{quiz_id}/problems")
async def add_problem(
    quiz_id: str, payload: QuizProblemPayload, teacher: str = Depends(require_teacher)
) -> Quiz:
    ensure_found(await quizzes.add_problem(teacher, quiz_id, payload))
    return await load_quiz(teacher, quiz_id)


@router.put("/{quiz_id}/problems/{problem_id}")
async def update_problem(
    quiz_id: str,
    problem_id: str,
    payload: QuizProblemPayload,
    teacher: str = Depends(require_teacher),
) -> Quiz:
    ensure_found(await quizzes.update_problem(teacher, quiz_id, problem_id, payload))
    return await load_quiz(teacher, quiz_id)


@router.delete("/{quiz_id}/problems/{problem_id}")
async def delete_problem(
    quiz_id: str, problem_id: str, teacher: str = Depends(require_teacher)
) -> Quiz:
    ensure_found(await quizzes.delete_problem(teacher, quiz_id, problem_id))
    return await load_quiz(teacher, quiz_id)


@router.put("/{quiz_id}/order")
async def reorder_problems(
    quiz_id: str, payload: QuizOrderPayload, teacher: str = Depends(require_teacher)
) -> Quiz:
    ensure_found(await quizzes.reorder_problems(teacher, quiz_id, payload.problemIds))
    return await load_quiz(teacher, quiz_id)
