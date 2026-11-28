import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import db  # noqa: F401  (crea las tablas al arrancar)
from .config import settings
from .models import StudentState

app = FastAPI(title="Kodee Classroom")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# Estado en memoria por sala: room -> {sid: StudentState}
rooms: dict[str, dict[str, StudentState]] = {}


@app.get("/api/health")
async def health():
    return {"ok": True, "ai": settings.ai_enabled}


async def broadcast_room(room: str) -> None:
    students = [s.model_dump() for s in rooms.get(room, {}).values()]
    await sio.emit("room:state", {"room": room, "students": students}, room=f"teacher:{room}")


@sio.on("teacher:join")
async def teacher_join(sid, data):
    room = data["room"]
    await sio.enter_room(sid, f"teacher:{room}")
    rooms.setdefault(room, {})
    await broadcast_room(room)


@sio.on("student:join")
async def student_join(sid, data):
    room, name = data["room"], data["name"]
    await sio.enter_room(sid, f"student:{room}")
    rooms.setdefault(room, {})[sid] = StudentState(id=sid, name=name)
    await sio.save_session(sid, {"room": room})
    await broadcast_room(room)


@sio.event
async def disconnect(sid, *args):
    room = (await sio.get_session(sid) or {}).get("room")
    if room and rooms.get(room, {}).pop(sid, None):
        await broadcast_room(room)


# App ASGI final: Socket.IO en /socket.io, el resto lo sirve FastAPI.
asgi = socketio.ASGIApp(sio, other_asgi_app=app)
print(f"Kodee Classroom server — AI {'ON' if settings.ai_enabled else 'OFF (falta OPENAI_API_KEY)'}")
