from ..db import conn


def record_hints_used(room: str, student: str, level_id: str, hints_used: int) -> int:
    """Guarda cuántas pistas ha abierto el alumno en el problema y devuelve el total guardado.

    Nos quedamos con el máximo: si el alumno recarga la página y vuelve a abrir
    pistas que ya había visto, el contador no baja ni se duplica.
    """
    conn.execute(
        """
        INSERT INTO hint_usage (room, student, level_id, hints_used) VALUES (?, ?, ?, ?)
        ON CONFLICT (room, student, level_id)
        DO UPDATE SET hints_used = MAX(hints_used, excluded.hints_used),
                      updated_at = datetime('now')
        """,
        (room, student, level_id, hints_used),
    )
    conn.commit()
    row = conn.execute(
        "SELECT hints_used FROM hint_usage WHERE room = ? AND student = ? AND level_id = ?",
        (room, student, level_id),
    ).fetchone()
    return int(row["hints_used"])
