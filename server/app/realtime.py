import socketio

from .models import StudentState

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# Estado en memoria por sala: room -> {sid: StudentState}
rooms: dict[str, dict[str, StudentState]] = {}


async def broadcast_room(room: str) -> None:
    students = [s.model_dump() for s in rooms.get(room, {}).values()]
    await sio.emit("room:state", {"room": room, "students": students}, room=f"teacher:{room}")


@sio.on("teacher:join")
async def teacher_join(sid: str, data: dict) -> None:
    room = data["room"]
    await sio.enter_room(sid, f"teacher:{room}")
    rooms.setdefault(room, {})
    await broadcast_room(room)


@sio.on("student:join")
async def student_join(sid: str, data: dict) -> None:
    room, name = data["room"], data["name"]
    await sio.enter_room(sid, f"student:{room}")
    rooms.setdefault(room, {})[sid] = StudentState(id=sid, name=name)
    await sio.save_session(sid, {"room": room})
    await broadcast_room(room)


@sio.event
async def disconnect(sid: str, *args: object) -> None:
    room = (await sio.get_session(sid) or {}).get("room")
    if room and rooms.get(room, {}).pop(sid, None):
        await broadcast_room(room)
