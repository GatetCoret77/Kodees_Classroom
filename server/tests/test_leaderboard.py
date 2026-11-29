import unittest
from unittest.mock import patch

from app.services.leaderboard import get_leaderboard, score_problem


class LeaderboardScoringTests(unittest.TestCase):
    def test_solved_problem_starts_with_ten_points(self) -> None:
        self.assertEqual(score_problem(solved=True, failed_attempts=0), 10)

    def test_each_failed_attempt_removes_one_point(self) -> None:
        self.assertEqual(score_problem(solved=True, failed_attempts=3), 7)

    def test_problem_score_never_drops_below_zero(self) -> None:
        self.assertEqual(score_problem(solved=True, failed_attempts=15), 0)

    def test_unsolved_problem_does_not_award_points(self) -> None:
        self.assertEqual(score_problem(solved=False, failed_attempts=4), 0)


class _FakeConnection:
    def __init__(self, rows: list[dict[str, object]]) -> None:
        self.rows = rows

    async def __aenter__(self) -> "_FakeConnection":
        return self

    async def __aexit__(self, error_type: object, error: object, traceback: object) -> None:
        return None

    async def execute(self, query: str, params: dict[str, str]) -> "_FakeConnection":
        return self

    async def fetchall(self) -> list[dict[str, object]]:
        return self.rows


class LeaderboardAggregationTests(unittest.IsolatedAsyncioTestCase):
    async def test_leaderboard_sums_problem_scores_and_keeps_students_without_attempts(self) -> None:
        rows: list[dict[str, object]] = [
            {
                "student": "Aina",
                "avatar": "aina",
                "level_id": "exercise-1",
                "solved": True,
                "attempts": 3,
                "failed_attempts": 2,
                "hints_used": 4,
            },
            {
                "student": "Aina",
                "avatar": "aina",
                "level_id": "exercise-2",
                "solved": False,
                "attempts": 2,
                "failed_attempts": 2,
                "hints_used": 4,
            },
            {
                "student": "Biel",
                "avatar": "biel",
                "level_id": "exercise-3",
                "solved": True,
                "attempts": 1,
                "failed_attempts": 0,
                "hints_used": 1,
            },
            {
                "student": "Clara",
                "avatar": None,
                "level_id": None,
                "solved": None,
                "attempts": None,
                "failed_attempts": None,
                "hints_used": 0,
            },
        ]
        connection = _FakeConnection(rows)

        with patch("app.services.leaderboard.pool.connection", return_value=connection):
            leaderboard = await get_leaderboard("ABC123")

        self.assertEqual(
            [(row.student, row.score, row.solved, row.attempts) for row in leaderboard],
            [("Biel", 10, 1, 1), ("Aina", 8, 1, 5), ("Clara", 0, 0, 0)],
        )


if __name__ == "__main__":
    unittest.main()