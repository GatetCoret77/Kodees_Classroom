import Database from 'better-sqlite3'

export const db = new Database('debug-detective.db')
db.pragma('journal_mode = WAL')

// Cada intento de un alumno queda registrado: es la "memoria" del agente de diagnóstico.
db.exec(`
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
`)
