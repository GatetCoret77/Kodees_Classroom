# 🕵️ Debug Detective

Herramienta low-code para enseñar programación en el aula: los alumnos **arreglan** programas con errores (bloques visuales o código), un tutor socrático con IA les guía sin dar la solución, y el profesor ve en tiempo real los patrones de error de la clase.

HackEPS 2026 · Reto JetBrains *No code / Low code*.

## Setup

```bash
npm install
cp .env.example .env   # y pon tu OPENAI_API_KEY
npm run dev
```

- Cliente: http://localhost:5173 (también accesible desde móviles en la misma red)
- Servidor: http://localhost:3001 · `GET /api/health`

## Estructura

```
client/   React + Vite + Tailwind + Blockly (UI alumno y profesor)
server/   Node + Express + Socket.IO + SQLite + OpenAI
shared/   Tipos compartidos (eventos de socket, estado)
docs/     agents.md: registro del desarrollo con agentes (JetBrains Air)
```
