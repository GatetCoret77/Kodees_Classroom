import socketio

from .models import (
    AttemptPayload,
    ExercisePublishPayload,
    HintRevealPayload,
    StudentState,
)
from .services.exercises import (
    check_attempt,
    create_exercise,
    get_current_exercise,
    has_solved,
    to_public,
)
from .services.hints import record_hints_used
from .services.leaderboard import get_leaderboard, register_student

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# Estado en memoria por sala: room -> {sid: StudentState}
rooms: dict[str, dict[str, StudentState]] = {}
# Salas cuya sesión ha terminado: los alumnos ven la clasificación final (como al final de un
# Kahoot). Si el profesor envía otro ejercicio, empieza otra ronda y se vuelve a ocultar.
leaderboard_revealed: set[str] = set()


async def broadcast_room(room: str) -> None:
    students = [s.model_dump() for s in rooms.get(room, {}).values()]
    await sio.emit("room:state", {"room": room, "students": students}, room=f"teacher:{room}")


async def emit_leaderboard(room: str, to: str) -> None:
    rows = [row.model_dump() for row in await get_leaderboard(room)]
    await sio.emit("leaderboard:show", {"rows": rows}, room=to)


async def find_student(sid: str) -> tuple[str, StudentState] | None:
    room = (await sio.get_session(sid) or {}).get("room")
    student = rooms.get(room, {}).get(sid) if room else None
    return (room, student) if room and student else None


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
    exercise_id = (await get_current_exercise(room)).id
    # Si recarga la página después de resolverlo, el profesor lo sigue viendo como resuelto
    status = "solved" if await has_solved(room, name, exercise_id) else "idle"
    rooms.setdefault(room, {})[sid] = StudentState(
        id=sid, name=name, levelId=exercise_id, status=status
    )
    await register_student(room, name)
    await sio.save_session(sid, {"room": room})
    if room in leaderboard_revealed:
        await emit_leaderboard(room, to=sid)
    await broadcast_room(room)


@sio.on("hint:reveal")
async def hint_reveal(sid: str, data: dict) -> None:
    payload = HintRevealPayload.model_validate(data)
    found = await find_student(sid)
    if found is None:
        return
    room, student = found
    student.levelId = payload.levelId
    student.hintsUsed = await record_hints_used(
        room, student.name, payload.levelId, payload.hintsUsed
    )
    await broadcast_room(room)


@sio.on("exercise:publish")
async def exercise_publish(sid: str, data: dict) -> dict:
    payload = ExercisePublishPayload.model_validate(data)
    exercise = await create_exercise(payload)
    leaderboard_revealed.discard(payload.room)
    for student in rooms.get(payload.room, {}).values():
        student.levelId, student.status, student.attempts, student.hintsUsed = (
            exercise.id, "idle", 0, 0
        )
    public = to_public(exercise).model_dump()
    await sio.emit("exercise:assigned", public, room=f"student:{payload.room}")
    await broadcast_room(payload.room)
    return {"exerciseId": exercise.id}


@sio.on("exercise:attempt")
async def exercise_attempt(sid: str, data: dict) -> dict:
    payload = AttemptPayload.model_validate(data)
    found = await find_student(sid)
    if found is None:
        return {"checked": False, "success": False}
    room, student = found
    result = await check_attempt(
        room,
        student.name,
        payload.exerciseId,
        payload.files,
        payload.output,
        payload.failed,
        payload.testOutputs,
    )
    if result.checked:
        student.attempts += 1
        if student.status != "solved":
            student.status = "solved" if result.success else "working"
        await broadcast_room(room)
    return result.model_dump()


@sio.on("session:end")
async def session_end(sid: str, data: dict) -> None:
    room = data["room"]
    leaderboard_revealed.add(room)
    await emit_leaderboard(room, to=f"student:{room}")


@sio.event
async def disconnect(sid: str, *args: object) -> None:
    found = await find_student(sid)
    if found and rooms[found[0]].pop(sid, None):
        await broadcast_room(found[0])
