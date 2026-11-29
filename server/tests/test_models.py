import unittest

from pydantic import ValidationError

from app.models import RoomChatJoinPayload, StudentJoinPayload


class StudentAvatarModelTests(unittest.TestCase):
    def test_custom_avatar_is_valid_for_student_and_chat(self) -> None:
        avatar = "kodee_pink_happy"
        student = StudentJoinPayload(room="ABC123", name="Aina", avatar=avatar)
        chat = RoomChatJoinPayload(room="ABC123", name="Profesor", role="teacher", avatar=avatar)

        self.assertEqual(student.avatar, avatar)
        self.assertEqual(chat.avatar, avatar)

    def test_legacy_avatar_remains_valid(self) -> None:
        payload = StudentJoinPayload(room="ABC123", name="Aina", avatar="aina")

        self.assertEqual(payload.avatar, "aina")

    def test_unknown_avatar_is_rejected(self) -> None:
        with self.assertRaises(ValidationError):
            StudentJoinPayload(room="ABC123", name="Aina", avatar="kodee_orange_happy")


if __name__ == "__main__":
    unittest.main()