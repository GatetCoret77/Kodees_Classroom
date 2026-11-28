import unittest
from unittest.mock import AsyncMock, patch

from app import realtime
from app.models import RoomChatMessage


class RoomChatHandlerTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        realtime.room_chat_messages.clear()

    async def test_join_sends_room_history(self) -> None:
        message = RoomChatMessage(
            id="message-id",
            senderId="teacher-sid",
            sender="Professor",
            role="teacher",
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
                {"room": "ABC123", "name": "Aina", "role": "student"},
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
            },
        )
        enter_room.assert_awaited_once_with("student-sid", "chat:ABC123")
        emit.assert_awaited_once_with(
            "room-chat:history",
            {"messages": [message.model_dump()]},
            to="student-sid",
        )

    async def test_send_broadcasts_message_with_joined_identity(self) -> None:
        with (
            patch.object(
                realtime.sio,
                "get_session",
                new_callable=AsyncMock,
                return_value={"room": "ABC123", "role": "teacher", "name": "Professor"},
            ),
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            result = await realtime.room_chat_send("teacher-sid", {"content": "  Bon dia!  "})

        self.assertEqual(result, {"sent": True})
        event, message = emit.await_args.args
        self.assertEqual(event, "room-chat:message")
        self.assertEqual(message["senderId"], "teacher-sid")
        self.assertEqual(message["sender"], "Professor")
        self.assertEqual(message["role"], "teacher")
        self.assertEqual(message["content"], "Bon dia!")
        self.assertEqual(emit.await_args.kwargs, {"room": "chat:ABC123"})
        self.assertEqual(len(realtime.room_chat_messages["ABC123"]), 1)

    async def test_send_rejects_unidentified_socket(self) -> None:
        with (
            patch.object(realtime.sio, "get_session", new_callable=AsyncMock, return_value={}),
            patch.object(realtime.sio, "emit", new_callable=AsyncMock) as emit,
        ):
            result = await realtime.room_chat_send("unknown-sid", {"content": "Hola"})

        self.assertEqual(result, {"sent": False})
        emit.assert_not_awaited()


if __name__ == "__main__":
    unittest.main()