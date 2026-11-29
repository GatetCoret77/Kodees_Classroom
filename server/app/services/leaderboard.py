from dataclasses import dataclass

from ..db import pool
from ..models import LeaderboardRow, StudentAvatar

POINTS_PER_SOLVED_PROBLEM = 10
POINTS_PER_FAILED_ATTEMPT = 1

LEADERBOARD_QUERY = """
WITH attempts_by_problem AS (
    SELECT student,
           level_id,
           BOOL_OR(success) AS solved,
           COUNT(*) AS attempts,
           COUNT(*) FILTER (WHERE NOT success) AS failed_attempts
    FROM attempts
    WHERE room = %(room)s
    GROUP BY student, level_id
), hints AS (
    SELECT student, SUM(hints_used) AS hints_used
    FROM hint_usage WHERE room = %(room)s GROUP BY student
)
SELECT s.student,
       s.avatar,
       a.level_id,
       a.solved,
       a.attempts,
       a.failed_attempts,
       COALESCE(h.hints_used, 0) AS hints_used
FROM room_students s
LEFT JOIN attempts_by_problem a ON a.student = s.student
LEFT JOIN hints h ON h.student = s.student
WHERE s.room = %(room)s
ORDER BY s.student, a.level_id
"""


@dataclass
class _StudentTotals:
    avatar: StudentAvatar | None
    solved: int = 0
    hints_used: int = 0
    attempts: int = 0
    score: int = 0


def score_problem(solved: bool, failed_attempts: int) -> int:
    if not solved:
        return 0
    return max(0, POINTS_PER_SOLVED_PROBLEM - failed_attempts * POINTS_PER_FAILED_ATTEMPT)


async def register_student(room: str, student: str, avatar: StudentAvatar | None) -> None:
    async with pool.connection() as conn:
        await conn.execute(
            """INSERT INTO room_students (room, student, avatar) VALUES (%s, %s, %s)
            ON CONFLICT (room, student) DO UPDATE
            SET avatar = COALESCE(EXCLUDED.avatar, room_students.avatar)""",
            (room, student, avatar),
        )


async def get_leaderboard(room: str) -> list[LeaderboardRow]:
    async with pool.connection() as conn:
        cursor = await conn.execute(LEADERBOARD_QUERY, {"room": room})
        rows = await cursor.fetchall()
    totals_by_student: dict[str, _StudentTotals] = {}
    for row in rows:
        student = row["student"]
        totals = totals_by_student.setdefault(student, _StudentTotals(avatar=row["avatar"]))
        totals.hints_used = int(row["hints_used"])
        if row["level_id"] is None:
            continue
        solved = bool(row["solved"])
        totals.solved += int(solved)
        totals.attempts += int(row["attempts"])
        totals.score += score_problem(solved, int(row["failed_attempts"]))

    leaderboard = [
        LeaderboardRow(
            student=student,
            avatar=totals.avatar,
            solved=totals.solved,
            hintsUsed=totals.hints_used,
            attempts=totals.attempts,
            score=totals.score,
        )
        for student, totals in totals_by_student.items()
    ]
    return sorted(
        leaderboard,
        key=lambda row: (-row.score, -row.solved, row.hintsUsed, row.attempts, row.student),
    )
