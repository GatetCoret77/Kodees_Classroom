import unittest
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from unittest.mock import AsyncMock, patch

from app import realtime
from app.models import RoomChatMessage


class RoomChatHandlerTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        realtime.room_chat_messages.clear()
        realtime.rooms.clear()

    async def test_join_sends_room_history(self) -> None:
        message = RoomChatMessage(
            id="message-id",
            senderId="teacher-sid",
            sender="Profesor",
            role="teacher",
            avatar=None,
            content="Hola classe!",
            sentAt="2026-11-28T20:00:00+00:00",
        )
        realtime.room_chat_messages["ABC123"] = [message]
        with (
            # La sesión ya tiene la identidad guardada al conectar: unirse al chat no la puede borrar
            patch.object(
                realtime.sio,
                "get_session",
                new_callable=AsyncMock,
                return_value={"teacher": "auth0|teacher-1"},
            ),
            patch.object(realtime.sio, "save_session", new_callable=AsyncMock) as save_session,
            patch.object(realtime.sio, "enter_room", new_callable=AsyncMock) as enter_room,
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            await realtime.room_chat_join(
                "student-sid",
                {"room": "ABC123", "name": "Aina", "role": "student", "avatar": "aina"},
            )

        sid, saved = save_session.await_args.args
        self.assertEqual(sid, "student-sid")
        self.assertEqual(
            saved,
            {
                "teacher": "auth0|teacher-1",
                "room": "ABC123",
                "chatRoom": "ABC123",
                "role": "student",
                "name": "Aina",
                "avatar": "aina",
            },
        )
        enter_room.assert_awaited_once_with("student-sid", "chat:ABC123")
        emit.assert_awaited_once_with(
            "room-chat:history",
            {"messages": [message.model_dump()]},
            to="student-sid",
        )

    async def test_join_as_teacher_requires_teacher_identity(self) -> None:
        with (
            patch.object(realtime.sio, "get_session", new_callable=AsyncMock, return_value={}),
            patch.object(realtime.sio, "session") as session,
            patch.object(realtime.sio, "enter_room", new_callable=AsyncMock) as enter_room,
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            await realtime.room_chat_join(
                "student-sid",
                {"room": "ABC123", "name": "Bruno", "role": "teacher", "avatar": None},
            )

        session.assert_not_called()
        enter_room.assert_not_awaited()
        emit.assert_not_awaited()

    async def test_join_as_teacher_requires_owning_the_room(self) -> None:
        with (
            patch.object(
                realtime.sio,
                "get_session",
                new_callable=AsyncMock,
                return_value={"teacher": "auth0|other-teacher"},
            ),
            patch.object(realtime, "claim_room", new_callable=AsyncMock, return_value=False),
            patch.object(realtime.sio, "enter_room", new_callable=AsyncMock) as enter_room,
        ):
            await realtime.room_chat_join(
                "other-sid",
                {"room": "ABC123", "name": "Profesor", "role": "teacher", "avatar": None},
            )

        enter_room.assert_not_awaited()

    async def test_room_owner_joins_chat_as_teacher(self) -> None:
        saved_session: dict[str, object] = {"teacher": "auth0|teacher-1"}

        @asynccontextmanager
        async def session_context(_sid: str) -> AsyncIterator[dict[str, object]]:
            yield saved_session

        with (
            patch.object(
                realtime.sio, "get_session", new_callable=AsyncMock, return_value=saved_session
            ),
            patch.object(realtime.sio, "session", side_effect=session_context),
            patch.object(realtime, "claim_room", new_callable=AsyncMock, return_value=True),
            patch.object(realtime.sio, "enter_room", new_callable=AsyncMock) as enter_room,
            patch.object(realtime.sio, "emit", new_callable=AsyncMock),
        ):
            await realtime.room_chat_join(
                "teacher-sid",
                {"room": "ABC123", "name": "Profesor", "role": "teacher", "avatar": None},
            )

        enter_room.assert_awaited_once_with("teacher-sid", "chat:ABC123")
        self.assertEqual(saved_session["role"], "teacher")

    async def test_send_broadcasts_message_with_joined_identity(self) -> None:
        with (
            patch.object(
                realtime.sio,
                "get_session",
                new_callable=AsyncMock,
                return_value={
                    "room": "ABC123",
                    "role": "teacher",
                    "name": "Profesor",
                    "avatar": None,
                },
            ),
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            result = await realtime.room_chat_send("teacher-sid", {"content": "  Bon dia!  "})

        self.assertEqual(result, {"sent": True})
        event, message = emit.await_args.args
        self.assertEqual(event, "room-chat:message")
        self.assertEqual(message["senderId"], "teacher-sid")
        self.assertEqual(message["sender"], "Profesor")
        self.assertEqual(message["role"], "teacher")
        self.assertIsNone(message["avatar"])
        self.assertEqual(message["content"], "Bon dia!")
        self.assertEqual(emit.await_args.kwargs, {"room": "chat:ABC123"})
        self.assertEqual(len(realtime.room_chat_messages["ABC123"]), 1)

    async def test_student_message_includes_profile_avatar(self) -> None:
        with (
            patch.object(
                realtime.sio,
                "get_session",
                new_callable=AsyncMock,
                return_value={
                    "room": "ABC123",
                    "role": "student",
                    "name": "Aina",
                    "avatar": "aina",
                },
            ),
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            result = await realtime.room_chat_send("student-sid", {"content": "Hola"})

        self.assertEqual(result, {"sent": True})
        message = emit.await_args.args[1]
        self.assertEqual(message["sender"], "Aina")
        self.assertEqual(message["avatar"], "aina")

    async def test_send_rejects_unidentified_socket(self) -> None:
        with (
            patch.object(realtime.sio, "get_session", new_callable=AsyncMock, return_value={}),
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            result = await realtime.room_chat_send("unknown-sid", {"content": "Hola"})

        self.assertEqual(result, {"sent": False})
        emit.assert_not_awaited()

    async def test_student_join_keeps_avatar_in_room_state_and_session(self) -> None:
        saved_session: dict[str, object] = {}

        @asynccontextmanager
        async def session_context(_sid: str) -> AsyncIterator[dict[str, object]]:
            yield saved_session

        with (
            patch.object(realtime.sio, "enter_room", new_callable=AsyncMock) as enter_room,
            patch.object(realtime.sio, "session", side_effect=session_context),
            patch.object(realtime, "get_current_exercise", new_callable=AsyncMock, return_value=None),
            patch.object(realtime, "register_student", new_callable=AsyncMock) as register_student,
            patch.object(realtime, "broadcast_room", new_callable=AsyncMock) as broadcast_room,
        ):
            await realtime.student_join(
                "student-sid",
                {"room": "ABC123", "name": "Aina", "avatar": "aina"},
            )

        enter_room.assert_awaited_once_with("student-sid", "student:ABC123")
        register_student.assert_awaited_once_with("ABC123", "Aina", "aina")
        self.assertEqual(realtime.rooms["ABC123"]["student-sid"].avatar, "aina")
        self.assertEqual(saved_session["avatar"], "aina")
        broadcast_room.assert_awaited_once_with("ABC123")


if __name__ == "__main__":
    unittest.main()