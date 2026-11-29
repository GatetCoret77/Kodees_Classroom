from ..db import pool
from ..models import LeaderboardRow, StudentAvatar

# Ejercicios resueltos (distintos), intentos y pistas de cada alumno que ha entrado en la sala.
# Orden: quien más ha resuelto; si empatan, quien ha usado menos pistas y luego menos intentos.
LEADERBOARD_QUERY = """
SELECT s.student,
       s.avatar,
       COALESCE(a.solved, 0) AS solved,
       COALESCE(a.attempts, 0) AS attempts,
       COALESCE(h.hints_used, 0) AS hints_used
FROM room_students s
LEFT JOIN (
    SELECT student,
           COUNT(DISTINCT CASE WHEN success THEN level_id END) AS solved,
           COUNT(*) AS attempts
    FROM attempts WHERE room = %(room)s GROUP BY student
) a ON a.student = s.student
LEFT JOIN (
    SELECT student, SUM(hints_used) AS hints_used
    FROM hint_usage WHERE room = %(room)s GROUP BY student
) h ON h.student = s.student
WHERE s.room = %(room)s
ORDER BY solved DESC, hints_used ASC, attempts ASC, s.student ASC
"""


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
    return [
        LeaderboardRow(
            student=row["student"],
            avatar=row["avatar"],
            solved=row["solved"],
            hintsUsed=row["hints_used"],
            attempts=row["attempts"],
        )
        for row in rows
    ]
