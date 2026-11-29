import asyncio
import logging
from collections.abc import Coroutine
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

import psycopg
import socketio
from openai import OpenAIError

from .auth import NOT_SIGNED_IN, check_teacher
from .models import (
    AttemptPayload,
    AttemptResult,
    ExercisePublishPayload,
    HintRevealPayload,
    QuizSendPayload,
    RadarHintPayload,
    RadarRoomPayload,
    RadarState,
    RoomChatJoinPayload,
    RoomChatMessage,
    RoomChatSendPayload,
    StudentJoinPayload,
    StudentState,
)
from .services.exercises import (
    check_attempt,
    create_exercise,
    find_exercise,
    get_current_exercise,
    has_solved,
    to_public,
)
from .services.hints import record_hints_used
from .services.leaderboard import get_leaderboard, register_student
from .services.misconceptions import analyze_failed_attempt, get_radar, write_group_hint
from .services.quizzes import get_problem_to_send
from .services.rooms import claim_room, is_room_owner

logger = logging.getLogger(__name__)
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
# Tareas en segundo plano (análisis del radar): se guardan para que no las borre el recolector
background_tasks: set[asyncio.Task[None]] = set()
MAX_ROOM_CHAT_MESSAGES = 100

# Estado en memoria por sala: room -> {sid: StudentState}
rooms: dict[str, dict[str, StudentState]] = {}
room_chat_messages: dict[str, list[RoomChatMessage]] = {}
# Salas cuya sesión ha terminado: los alumnos ven la clasificación final (como al final de un
# Kahoot). Si el profesor envía otro ejercicio, empieza otra ronda y se vuelve a ocultar.
leaderboard_revealed: set[str] = set()

NOT_YOUR_ROOM = "Esta sala es de otro profesor."


def run_in_background(coroutine: Coroutine[Any, Any, None]) -> None:
    task = asyncio.create_task(coroutine)
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)


async def current_radar(room: str) -> RadarState:
    exercise = await get_current_exercise(room)
    groups = await get_radar(room, exercise.id) if exercise else []
    return RadarState(exerciseId=exercise.id if exercise else None, groups=groups)


async def broadcast_radar(room: str) -> None:
    radar = await current_radar(room)
    await sio.emit("radar:update", radar.model_dump(), room=f"teacher:{room}")


async def analyze_and_broadcast(
    room: str, student: str, payload: AttemptPayload, result: AttemptResult
) -> None:
    """Analiza un intento fallido para el radar sin hacer esperar al alumno."""
    try:
        exercise = await find_exercise(payload.exerciseId)
        if exercise is not None:
            await analyze_failed_attempt(
                room,
                student,
                exercise,
                payload.files,
                result.testResults,
                payload.testOutputs,
                payload.failed,
            )
        await broadcast_radar(room)
    except (OpenAIError, psycopg.Error) as error:
        # El radar es una ayuda: si falla, el alumno ya tiene su corrección y la clase sigue
        logger.warning("Radar: no se ha podido analizar el intento de %s: %s", student, error)


async def broadcast_room(room: str) -> None:
    students = [s.model_dump() for s in rooms.get(room, {}).values()]
    await sio.emit("room:state", {"room": room, "students": students}, room=f"teacher:{room}")


async def emit_leaderboard(room: str, to: str) -> None:
    rows = [row.model_dump() for row in await get_leaderboard(room)]
    await sio.emit("leaderboard:show", {"rows": rows}, room=to)


async def room_access_error(sid: str, room: str) -> str | None:
    """Por qué este socket no puede gestionar la sala, o None si es su profesor."""
    session = await sio.get_session(sid) or {}
    teacher = session.get("teacher")
    if not teacher:
        return session.get("teacher_error") or NOT_SIGNED_IN
    return None if await is_room_owner(room, teacher) else NOT_YOUR_ROOM


async def find_student(sid: str) -> tuple[str, StudentState] | None:
    room = (await sio.get_session(sid) or {}).get("room")
    student = rooms.get(room, {}).get(sid) if room else None
    return (room, student) if room and student else None


@sio.event
async def connect(sid: str, environ: dict, auth: dict | None = None) -> None:
    # Los profesores se conectan con el token de Auth0; los alumnos, sin cuenta ni token
    token = (auth or {}).get("token")
    check = await check_teacher(token)
    if check.teacher:
        await sio.save_session(sid, {"teacher": check.teacher})
    elif token:
        # Ha iniciado sesión pero no puede ser profesor: se guarda el motivo para enseñárselo
        await sio.save_session(sid, {"teacher_error": check.error})


@sio.on("teacher:join")
async def teacher_join(sid: str, data: dict) -> None:
    room = data["room"]
    session = await sio.get_session(sid) or {}
    teacher = session.get("teacher")
    if not teacher or not await claim_room(room, teacher):
        reason = NOT_YOUR_ROOM if teacher else session.get("teacher_error") or NOT_SIGNED_IN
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
    # El rol lo manda el cliente: sin esta comprobación, cualquier alumno con el código de sala
    # podría escribir como «Profesor». claim_room y no is_room_owner porque este evento puede
    # llegar antes que teacher:join, que es quien reclama la sala
    teacher = previous_session.get("teacher")
    if payload.role == "teacher" and not (teacher and await claim_room(payload.room, teacher)):
        return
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
    await broadcast_radar(payload.room)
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
        if result.success:
            # Deja de estar atascado: sale de su grupo del radar
            run_in_background(broadcast_radar(room))
        else:
            run_in_background(analyze_and_broadcast(room, student.name, payload, result))
    return result.model_dump()


@sio.on("radar:request")
async def radar_request(sid: str, data: dict) -> dict:
    """El profesor abre el modo jugar: estado actual del radar de su sala."""
    payload = RadarRoomPayload.model_validate(data)
    error = await room_access_error(sid, payload.room)
    if error:
        return {"error": error}
    return (await current_radar(payload.room)).model_dump()


@sio.on("radar:hint-group")
async def radar_hint_group(sid: str, data: dict) -> dict:
    """Envía una pista (escrita por la IA para ese error) a los alumnos de un grupo del radar."""
    payload = RadarHintPayload.model_validate(data)
    error = await room_access_error(sid, payload.room)
    if error:
        return {"error": error}
    written = await write_group_hint(payload.room, payload.groupId)
    if written is None:
        return {"error": "Este grupo ya no existe."}
    students, hint = written
    targets = [
        student_sid
        for student_sid, student in rooms.get(payload.room, {}).items()
        if student.name in students
    ]
    for student_sid in targets:
        await sio.emit("hint:teacher", {"text": hint}, to=student_sid)
    return {"sent": len(targets), "hint": hint}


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
