from psycopg.rows import dict_row
from psycopg_pool import AsyncConnectionPool

from .config import settings

# Esquema de PostgreSQL (Tiger Data). files, hints y test_cases van en JSON como texto.
SCHEMA = """
-- pgvector: el radar agrupa los errores de los alumnos por su significado
CREATE EXTENSION IF NOT EXISTS vector;

-- Cada intento de un alumno queda registrado: es la "memoria" del agente de diagnóstico.
CREATE TABLE IF NOT EXISTS attempts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room TEXT NOT NULL,
    student TEXT NOT NULL,
    level_id TEXT NOT NULL,
    program TEXT NOT NULL,
    success BOOLEAN NOT NULL,
    misconception TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attempts_room_student ON attempts (room, student, level_id);

-- Pistas abiertas por cada alumno en cada problema.
CREATE TABLE IF NOT EXISTS hint_usage (
    room TEXT NOT NULL,
    student TEXT NOT NULL,
    level_id TEXT NOT NULL,
    hints_used INTEGER NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (room, student, level_id)
);

-- Ejercicios que el profesor envía a la clase.
CREATE TABLE IF NOT EXISTS exercises (
    id TEXT PRIMARY KEY,
    room TEXT NOT NULL,
    title TEXT NOT NULL,
    files TEXT NOT NULL,
    hints TEXT NOT NULL,
    expected_output TEXT,
    test_cases TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exercises_room_created ON exercises (room, created_at DESC);

-- Cada sala es del profesor que la crea (el `sub` de Auth0, o "demo" sin Auth0).
CREATE TABLE IF NOT EXISTS rooms (
    code TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tests guardados del profesor (hub): listas ordenadas de problemas ya preparados.
CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quizzes_owner ON quizzes (owner, updated_at DESC);

-- Cada problema guarda todo lo necesario para enviarlo al instante (pistas, pruebas y salidas).
CREATE TABLE IF NOT EXISTS quiz_problems (
    id TEXT PRIMARY KEY,
    quiz_id TEXT NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    title TEXT NOT NULL,
    files TEXT NOT NULL,
    hints TEXT NOT NULL,
    expected_output TEXT,
    test_cases TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS quiz_problems_quiz ON quiz_problems (quiz_id, position);

-- Radar de errores: cada grupo es un error conceptual que comparten varios alumnos.
CREATE TABLE IF NOT EXISTS misconception_groups (
    id TEXT PRIMARY KEY,
    room TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    label TEXT NOT NULL,
    -- Qué sale mal, sin decir cómo arreglarlo: es lo único que ve la IA que escribe la pista
    symptom TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE misconception_groups ADD COLUMN IF NOT EXISTS symptom TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS misconception_groups_exercise
    ON misconception_groups (room, exercise_id);

-- Un intento fallido analizado: la descripción del error y su vector (si hay IA).
CREATE TABLE IF NOT EXISTS misconceptions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    student TEXT NOT NULL,
    group_id TEXT NOT NULL REFERENCES misconception_groups (id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    embedding vector,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS misconceptions_exercise
    ON misconceptions (room, exercise_id, student, created_at DESC);

-- Alumnos que han entrado alguna vez en la sala (para la clasificación).
CREATE TABLE IF NOT EXISTS room_students (
    room TEXT NOT NULL,
    student TEXT NOT NULL,
    PRIMARY KEY (room, student)
);
ALTER TABLE room_students ADD COLUMN IF NOT EXISTS avatar TEXT;
"""

# La base de datos está en la nube y cada viaje cuesta latencia, así que:
# - pool asíncrono para no bloquear el servidor mientras espera una consulta;
# - conexiones ya abiertas desde el arranque (abrir una nueva cuesta varios viajes: TLS y login);
# - sin comprobar la conexión en cada uso (sería otro viaje): las que llevan más de un minuto
#   inactivas se renuevan en segundo plano, antes de que el servidor las cierre;
# - autocommit: cada operación es una sola sentencia, así no hay un viaje extra para el COMMIT.
pool = AsyncConnectionPool(
    settings.database_url,
    open=False,
    min_size=4,
    max_size=10,
    max_idle=60,
    kwargs={"row_factory": dict_row, "autocommit": True},
)


async def open_database() -> None:
    if not settings.database_url:
        raise RuntimeError("Falta DATABASE_URL al .env (la cadena de conexión de Tiger Data)")
    await pool.open(wait=True, timeout=15)
    async with pool.connection() as conn:
        await conn.execute(SCHEMA)


async def close_database() -> None:
    await pool.close()
