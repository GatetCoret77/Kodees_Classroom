# Kodee Classroom

Herramienta low-code para enseñar programación en el aula (pensada para ordenador). Los alumnos **arreglan** programas con errores (bloques visuales o código), un tutor socrático con IA les guía sin darles la solución y el profesor ve en tiempo real los patrones de error de la clase.

HackEPS 2026 · Reto JetBrains *No code / Low code*.

## Requisitos
- Node 20+ y npm
- Python 3.10+ y [uv](https://docs.astral.sh/uv/)

## Setup

```bash
npm install                 # dependencias del cliente y de la raíz
(cd server && uv sync)      # dependencias de Python
cp .env.example .env        # y pon DATABASE_URL (Tiger Data), OPENAI_API_KEY y las VITE_AUTH0_*
npm run dev                 # arranca el servidor y el cliente
```

- Cliente: http://localhost:5173
- Servidor (FastAPI): http://localhost:3001 · `GET /api/health` · documentación en `/docs`

## Estructura

```
client/   React + Vite + Tailwind + Blockly (UI del alumno y del profesor)
          src/types.ts = contrato de eventos de Socket.IO
server/   FastAPI + python-socketio + PostgreSQL (Tiger Data) + OpenAI
          app/models.py = el mismo contrato en Pydantic (mantener sincronizado)
docs/     agents.md: registro del desarrollo con agentes (JetBrains Air)
```
