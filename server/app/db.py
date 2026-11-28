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
    """
)
conn.commit()
