from ..db import conn
from ..models import LeaderboardRow


def register_student(room: str, student: str) -> None:
    conn.execute(
        "INSERT OR IGNORE INTO room_students (room, student) VALUES (?, ?)", (room, student)
    )
    conn.commit()


def get_leaderboard(room: str) -> list[LeaderboardRow]:
    """Ejercicios resueltos, pistas e intentos de cada alumno. Primero quien más ha resuelto."""
    rows = conn.execute(
        """
        SELECT s.student,
               COALESCE(a.solved, 0) AS solved,
               COALESCE(a.attempts, 0) AS attempts,
               COALESCE(h.hints_used, 0) AS hints_used
        FROM room_students s
        LEFT JOIN (
            SELECT student,
                   COUNT(DISTINCT CASE WHEN success = 1 THEN level_id END) AS solved,
                   COUNT(*) AS attempts
            FROM attempts WHERE room = ? GROUP BY student
        ) a ON a.student = s.student
        LEFT JOIN (
            SELECT student, SUM(hints_used) AS hints_used
            FROM hint_usage WHERE room = ? GROUP BY student
        ) h ON h.student = s.student
        WHERE s.room = ?
        ORDER BY solved DESC, hints_used ASC, attempts ASC, s.student ASC
        """,
        (room, room, room),
    ).fetchall()
    return [
        LeaderboardRow(
            student=row["student"],
            solved=row["solved"],
            hintsUsed=row["hints_used"],
            attempts=row["attempts"],
        )
        for row in rows
    ]
