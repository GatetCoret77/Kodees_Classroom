import json
import uuid
from typing import Any

from ..db import pool
from ..models import (
    CodeFile,
    ExercisePublishPayload,
    Quiz,
    QuizProblem,
    QuizProblemPayload,
    QuizSummary,
    TestCase,
)

# Todas las funciones reciben el profesor (`owner`): un test solo existe para quien lo creó.


async def list_quizzes(owner: str) -> list[QuizSummary]:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "SELECT q.id, q.title, q.updated_at, count(p.id) AS problems"
            " FROM quizzes q LEFT JOIN quiz_problems p ON p.quiz_id = q.id"
            " WHERE q.owner = %s GROUP BY q.id ORDER BY q.updated_at DESC",
            (owner,),
        )
        rows = await cursor.fetchall()
    return [
        QuizSummary(
            id=row["id"],
            title=row["title"],
            problemCount=row["problems"],
            updatedAt=row["updated_at"].isoformat(),
        )
        for row in rows
    ]


async def create_quiz(owner: str, title: str) -> Quiz:
    quiz_id = uuid.uuid4().hex[:10]
    async with pool.connection() as conn:
        await conn.execute(
            "INSERT INTO quizzes (id, owner, title) VALUES (%s, %s, %s)", (quiz_id, owner, title)
        )
    return Quiz(id=quiz_id, title=title, problems=[])


async def get_quiz(owner: str, quiz_id: str) -> Quiz | None:
    async with pool.connection() as conn:
        quiz = await (
            await conn.execute(
                "SELECT id, title FROM quizzes WHERE id = %s AND owner = %s", (quiz_id, owner)
            )
        ).fetchone()
        if quiz is None:
            return None
        rows = await (
            await conn.execute(
                "SELECT * FROM quiz_problems WHERE quiz_id = %s ORDER BY position", (quiz_id,)
            )
        ).fetchall()
    return Quiz(id=quiz["id"], title=quiz["title"], problems=[_to_problem(r) for r in rows])


async def rename_quiz(owner: str, quiz_id: str, title: str) -> bool:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "UPDATE quizzes SET title = %s, updated_at = now() WHERE id = %s AND owner = %s",
            (title, quiz_id, owner),
        )
        return cursor.rowcount > 0


async def delete_quiz(owner: str, quiz_id: str) -> bool:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "DELETE FROM quizzes WHERE id = %s AND owner = %s", (quiz_id, owner)
        )
        return cursor.rowcount > 0


async def add_problem(owner: str, quiz_id: str, payload: QuizProblemPayload) -> bool:
    """Añade el problema al final del test."""
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "INSERT INTO quiz_problems"
            " (id, quiz_id, position, title, files, hints, expected_output, test_cases)"
            " SELECT %s, q.id,"
            "  COALESCE((SELECT max(position) + 1 FROM quiz_problems WHERE quiz_id = q.id), 0),"
            "  %s, %s, %s, %s, %s"
            " FROM quizzes q WHERE q.id = %s AND q.owner = %s",
            (uuid.uuid4().hex[:10], *_problem_values(payload), quiz_id, owner),
        )
        if cursor.rowcount:
            await _touch(conn, quiz_id)
        return cursor.rowcount > 0


async def update_problem(
    owner: str, quiz_id: str, problem_id: str, payload: QuizProblemPayload
) -> bool:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "UPDATE quiz_problems SET title = %s, files = %s, hints = %s,"
            " expected_output = %s, test_cases = %s"
            " WHERE id = %s AND quiz_id IN (SELECT id FROM quizzes WHERE id = %s AND owner = %s)",
            (*_problem_values(payload), problem_id, quiz_id, owner),
        )
        if cursor.rowcount:
            await _touch(conn, quiz_id)
        return cursor.rowcount > 0


async def delete_problem(owner: str, quiz_id: str, problem_id: str) -> bool:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "DELETE FROM quiz_problems"
            " WHERE id = %s AND quiz_id IN (SELECT id FROM quizzes WHERE id = %s AND owner = %s)",
            (problem_id, quiz_id, owner),
        )
        if cursor.rowcount:
            await _touch(conn, quiz_id)
        return cursor.rowcount > 0


async def reorder_problems(owner: str, quiz_id: str, problem_ids: list[str]) -> bool:
    if await get_quiz(owner, quiz_id) is None:
        return False
    async with pool.connection() as conn:
        for position, problem_id in enumerate(problem_ids):
            await conn.execute(
                "UPDATE quiz_problems SET position = %s WHERE id = %s AND quiz_id = %s",
                (position, problem_id, quiz_id),
            )
        await _touch(conn, quiz_id)
    return True


async def get_problem_to_send(
    owner: str, quiz_id: str, problem_id: str, room: str
) -> ExercisePublishPayload | None:
    """El problema guardado, listo para enviarlo a la sala tal cual (sin volver a prepararlo)."""
    async with pool.connection() as conn:
        row = await (
            await conn.execute(
                "SELECT p.* FROM quiz_problems p JOIN quizzes q ON q.id = p.quiz_id"
                " WHERE p.id = %s AND q.id = %s AND q.owner = %s",
                (problem_id, quiz_id, owner),
            )
        ).fetchone()
    if row is None:
        return None
    return ExercisePublishPayload(
        room=room,
        title=row["title"],
        files=[CodeFile.model_validate(f) for f in json.loads(row["files"])],
        hints=json.loads(row["hints"]),
        expectedOutput=row["expected_output"],
        testCases=[TestCase.model_validate(c) for c in json.loads(row["test_cases"])],
    )


def _problem_values(payload: QuizProblemPayload) -> tuple[str, str, str, str | None, str]:
    return (
        payload.title,
        json.dumps([file.model_dump() for file in payload.files]),
        json.dumps(payload.hints),
        payload.expectedOutput,
        json.dumps([case.model_dump() for case in payload.testCases]),
    )


async def _touch(conn: Any, quiz_id: str) -> None:
    await conn.execute("UPDATE quizzes SET updated_at = now() WHERE id = %s", (quiz_id,))


def _to_problem(row: dict[str, Any]) -> QuizProblem:
    test_cases = json.loads(row["test_cases"])
    return QuizProblem(
        id=row["id"],
        title=row["title"],
        files=[CodeFile.model_validate(f) for f in json.loads(row["files"])],
        hints=json.loads(row["hints"]),
        testNames=[case["name"] for case in test_cases],
        autoChecked=row["expected_output"] is not None,
    )
