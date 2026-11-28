import sqlite3

from .config import settings

conn = sqlite3.connect(settings.db_path, check_same_thread=False)
conn.row_factory = sqlite3.Row
conn.execute("PRAGMA journal_mode = WAL")

# Cada intento de un alumno queda registrado: es la "memoria" del agente de diagnóstico.
conn.executescript(
    """
    CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room TEXT NOT NULL,
        student TEXT NOT NULL,
        level_id TEXT NOT NULL,
        program TEXT NOT NULL,
        success INTEGER NOT NULL,
        misconception TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );

    -- Pistas abiertas por cada alumno en cada problema.
    CREATE TABLE IF NOT EXISTS hint_usage (
        room TEXT NOT NULL,
        student TEXT NOT NULL,
        level_id TEXT NOT NULL,
        hints_used INTEGER NOT NULL,
        updated_at TEXT DEFAULT (datetime('now')),
        PRIMARY KEY (room, student, level_id)
    );

    -- Ejercicios que el profesor envía a la clase. files y hints van en JSON.
    CREATE TABLE IF NOT EXISTS exercises (
        id TEXT PRIMARY KEY,
        room TEXT NOT NULL,
        title TEXT NOT NULL,
        files TEXT NOT NULL,
        hints TEXT NOT NULL,
        expected_output TEXT,
        test_cases TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );

    -- Alumnos que han entrado alguna vez en la sala (para la clasificación).
    CREATE TABLE IF NOT EXISTS room_students (
        room TEXT NOT NULL,
        student TEXT NOT NULL,
        PRIMARY KEY (room, student)
    );
    """
)
conn.commit()

# Bases de datos creadas antes de que existieran las pruebas: se añade la columna
_exercise_columns = {row["name"] for row in conn.execute("PRAGMA table_info(exercises)")}
if "test_cases" not in _exercise_columns:
    conn.execute("ALTER TABLE exercises ADD COLUMN test_cases TEXT")
    conn.commit()
