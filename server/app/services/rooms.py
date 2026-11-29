from ..db import pool


async def claim_room(code: str, teacher: str) -> bool:
    """La sala es del primer profesor que entra. Devuelve si pertenece a `teacher`."""
    async with pool.connection() as conn:
        # DO UPDATE sin cambios para que RETURNING devuelva el dueño también si ya existía
        cursor = await conn.execute(
            "INSERT INTO rooms (code, owner) VALUES (%s, %s)"
            " ON CONFLICT (code) DO UPDATE SET code = EXCLUDED.code RETURNING owner",
            (code, teacher),
        )
        row = await cursor.fetchone()
    return row is not None and row["owner"] == teacher


async def is_room_owner(code: str, teacher: str) -> bool:
    async with pool.connection() as conn:
        cursor = await conn.execute(
            "SELECT 1 FROM rooms WHERE code = %s AND owner = %s", (code, teacher)
        )
        return await cursor.fetchone() is not None


async def room_exists(code: str) -> bool:
    """La sala existe desde que un profesor la abre (claim_room)."""
    async with pool.connection() as conn:
        cursor = await conn.execute("SELECT 1 FROM rooms WHERE code = %s", (code,))
        return await cursor.fetchone() is not None
