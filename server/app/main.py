from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .ai import EMBEDDINGS_PROVIDER
from .config import settings
from .db import close_database, open_database
from .realtime import sio

from .routers import faq, quizzes, rooms, teacher_assistant, stt
from .spa import SinglePageApp, has_built_client

@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    # Abre el pool de PostgreSQL y crea las tablas al arrancar
    await open_database()
    yield
    await close_database()


app = FastAPI(title="Kodee Classroom", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(rooms.router)
app.include_router(quizzes.router)
app.include_router(faq.router)
app.include_router(teacher_assistant.router)
app.include_router(stt.router)


@app.get("/api/health")
async def health() -> dict:
    return {"ok": True, "ai": settings.ai_enabled}


# En producción no hay Vite: el servidor sirve también el cliente, en el mismo origen que la API
# y Socket.IO. Va al final para que las rutas /api tengan prioridad.
if has_built_client(settings.static_dir):
    app.mount("/", SinglePageApp(directory=settings.static_dir, html=True), name="client")


# App ASGI final: Socket.IO en /socket.io, el resto lo sirve FastAPI.
asgi = socketio.ASGIApp(sio, other_asgi_app=app)
print(f"Kodee Classroom server — AI {'ON' if settings.ai_enabled else 'OFF (falta OPENAI_API_KEY)'}")
print(f"Radar de errores — embeddings: {EMBEDDINGS_PROVIDER}")
