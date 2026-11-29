from datetime import datetime, timezone
from uuid import uuid4

import socketio

from .auth import identify_teacher
from .models import (
    AttemptPayload,
    ExercisePublishPayload,
    HintRevealPayload,
    QuizSendPayload,
    RoomChatJoinPayload,
    RoomChatMessage,
    RoomChatSendPayload,
    StudentJoinPayload,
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
from .services.quizzes import get_problem_to_send
from .services.rooms import claim_room, is_room_owner

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
MAX_ROOM_CHAT_MESSAGES = 100

# Estado en memoria por sala: room -> {sid: StudentState}
rooms: dict[str, dict[str, StudentState]] = {}
room_chat_messages: dict[str, list[RoomChatMessage]] = {}
# Salas cuya sesión ha terminado: los alumnos ven la clasificación final (como al final de un
# Kahoot). Si el profesor envía otro ejercicio, empieza otra ronda y se vuelve a ocultar.
leaderboard_revealed: set[str] = set()

NOT_SIGNED_IN = "Tienes que iniciar sesión como profesor."
NOT_YOUR_ROOM = "Esta sala es de otro profesor."


async def broadcast_room(room: str) -> None:
    students = [s.model_dump() for s in rooms.get(room, {}).values()]
    await sio.emit("room:state", {"room": room, "students": students}, room=f"teacher:{room}")


async def emit_leaderboard(room: str, to: str) -> None:
    rows = [row.model_dump() for row in await get_leaderboard(room)]
    await sio.emit("leaderboard:show", {"rows": rows}, room=to)


async def room_access_error(sid: str, room: str) -> str | None:
    """Por qué este socket no puede gestionar la sala, o None si es su profesor."""
    teacher = (await sio.get_session(sid) or {}).get("teacher")
    if not teacher:
        return NOT_SIGNED_IN
    return None if await is_room_owner(room, teacher) else NOT_YOUR_ROOM


async def find_student(sid: str) -> tuple[str, StudentState] | None:
    room = (await sio.get_session(sid) or {}).get("room")
    student = rooms.get(room, {}).get(sid) if room else None
    return (room, student) if room and student else None


@sio.event
async def connect(sid: str, environ: dict, auth: dict | None = None) -> None:
    # Los profesores se conectan con el token de Auth0; los alumnos, sin cuenta ni token
    teacher = await identify_teacher((auth or {}).get("token"))
    if teacher:
        await sio.save_session(sid, {"teacher": teacher})


@sio.on("teacher:join")
async def teacher_join(sid: str, data: dict) -> None:
    room = data["room"]
    teacher = (await sio.get_session(sid) or {}).get("teacher")
    if not teacher or not await claim_room(room, teacher):
        reason = NOT_YOUR_ROOM if teacher else NOT_SIGNED_IN
        await sio.emit("room:denied", {"room": room, "reason": reason}, to=sid)
        return
    await sio.enter_room(sid, f"teacher:{room}")
    # Se añade a la sesión sin reemplazarla: la identidad del profesor ("teacher") se guardó al
    # conectar y la necesitan exercise:publish y session:end
    async with sio.session(sid) as session:
        session.update({"room": room, "chatRoom": room, "role": "teacher", "name": "Profesor"})
    rooms.setdefault(room, {})
    await broadcast_room(room)


@sio.on("student:join")
async def student_join(sid: str, data: dict) -> None:
    payload = StudentJoinPayload.model_validate(data)
    room, name = payload.room, payload.name
    await sio.enter_room(sid, f"student:{room}")
    exercise = await get_current_exercise(room)
    exercise_id = exercise.id if exercise else None
    # Si recarga la página después de resolverlo, el profesor lo sigue viendo como resuelto
    solved = exercise_id is not None and await has_solved(room, name, exercise_id)
    status = "solved" if solved else "idle"
    rooms.setdefault(room, {})[sid] = StudentState(
        id=sid, name=name, avatar=payload.avatar, levelId=exercise_id, status=status
    )
    await register_student(room, name, payload.avatar)
    async with sio.session(sid) as session:
        session.update(
            {
                "room": room,
                "chatRoom": room,
                "role": "student",
                "name": name,
                "avatar": payload.avatar,
            }
        )
    if room in leaderboard_revealed:
        await emit_leaderboard(room, to=sid)
    await broadcast_room(room)


@sio.on("room-chat:join")
async def room_chat_join(sid: str, data: dict) -> None:
    payload = RoomChatJoinPayload.model_validate(data)
    previous_session = await sio.get_session(sid) or {}
    previous_room = previous_session.get("chatRoom")
    if previous_room and previous_room != payload.room:
        await sio.leave_room(sid, f"chat:{previous_room}")

    async with sio.session(sid) as session:
        session.update(
            {
                "room": payload.room,
                "chatRoom": payload.room,
                "role": payload.role,
                "name": payload.name,
                "avatar": payload.avatar,
            }
        )
    await sio.enter_room(sid, f"chat:{payload.room}")
    history = [message.model_dump() for message in room_chat_messages.get(payload.room, [])]
    await sio.emit("room-chat:history", {"messages": history}, to=sid)


@sio.on("room-chat:send")
async def room_chat_send(sid: str, data: dict) -> dict[str, bool]:
    payload = RoomChatSendPayload.model_validate(data)
    session = await sio.get_session(sid) or {}
    room = session.get("room")
    role = session.get("role")
    sender = session.get("name")
    content = payload.content.strip()
    if not room or role not in {"student", "teacher"} or not sender or not content:
        return {"sent": False}

    message = RoomChatMessage(
        id=uuid4().hex,
        senderId=sid,
        sender=sender,
        role=role,
        avatar=session.get("avatar"),
        content=content,
        sentAt=datetime.now(timezone.utc).isoformat(timespec="seconds"),
    )
    history = room_chat_messages.setdefault(room, [])
    history.append(message)
    del history[:-MAX_ROOM_CHAT_MESSAGES]
    await sio.emit("room-chat:message", message.model_dump(), room=f"chat:{room}")
    return {"sent": True}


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


async def assign_exercise(payload: ExercisePublishPayload) -> str:
    """Guarda el ejercicio, lo envía a los alumnos de la sala y empieza una ronda nueva."""
    exercise = await create_exercise(payload)
    leaderboard_revealed.discard(payload.room)
    for student in rooms.get(payload.room, {}).values():
        student.levelId, student.status, student.attempts, student.hintsUsed = (
            exercise.id, "idle", 0, 0
        )
    public = to_public(exercise).model_dump()
    await sio.emit("exercise:assigned", public, room=f"student:{payload.room}")
    await broadcast_room(payload.room)
    return exercise.id


@sio.on("quiz:send-problem")
async def quiz_send_problem(sid: str, data: dict) -> dict:
    """Modo jugar: envía un problema de un test guardado, tal cual, sin volver a prepararlo."""
    payload = QuizSendPayload.model_validate(data)
    error = await room_access_error(sid, payload.room)
    if error:
        return {"error": error}
    teacher = (await sio.get_session(sid))["teacher"]
    exercise = await get_problem_to_send(teacher, payload.quizId, payload.problemId, payload.room)
    if exercise is None:
        return {"error": "No se ha encontrado el problema."}
    return {"exerciseId": await assign_exercise(exercise)}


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
    if await room_access_error(sid, room):
        return
    leaderboard_revealed.add(room)
    await emit_leaderboard(room, to=f"student:{room}")


@sio.event
async def disconnect(sid: str, *args: object) -> None:
    found = await find_student(sid)
    if found and rooms[found[0]].pop(sid, None):
        await broadcast_room(found[0])
