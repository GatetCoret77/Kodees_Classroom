from ..db import pool


async def record_hints_used(room: str, student: str, level_id: str, hints_used: int) -> int:
    """Guarda cuántas pistas ha abierto el alumno en el problema y devuelve el total guardado.

    Nos quedamos con el máximo: si el alumno recarga la página y vuelve a abrir
    pistas que ya había visto, el contador no baja ni se duplica.
    """
    async with pool.connection() as conn:
        cursor = await conn.execute(
            """
            INSERT INTO hint_usage (room, student, level_id, hints_used) VALUES (%s, %s, %s, %s)
            ON CONFLICT (room, student, level_id)
            DO UPDATE SET hints_used = GREATEST(hint_usage.hints_used, EXCLUDED.hints_used),
                          updated_at = now()
            RETURNING hints_used
            """,
            (room, student, level_id, hints_used),
        )
        row = await cursor.fetchone()
    assert row is not None
    return int(row["hints_used"])
