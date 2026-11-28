import json
import re
import sqlite3
import uuid

from ..db import conn
from ..models import (
    AttemptResult,
    CodeFile,
    Exercise,
    ExerciseDefinition,
    ExercisePublishPayload,
    TestCase,
    TestInput,
    TestOutput,
    TestResult,
)
from .levels import load_level

# Ejercicio que ve la clase hasta que el profesor envía uno propio
DEFAULT_LEVEL_ID = "average"


def create_exercise(payload: ExercisePublishPayload) -> ExerciseDefinition:
    exercise = ExerciseDefinition(
        id=uuid.uuid4().hex[:8],
        title=payload.title,
        files=payload.files,
        hints=payload.hints,
        expected_output=payload.expectedOutput,
        test_cases=payload.testCases,
    )
    conn.execute(
        "INSERT INTO exercises (id, room, title, files, hints, expected_output, test_cases)"
        " VALUES (?, ?, ?, ?, ?, ?, ?)",
        (
            exercise.id,
            payload.room,
            exercise.title,
            json.dumps([file.model_dump() for file in exercise.files]),
            json.dumps(exercise.hints),
            exercise.expected_output,
            json.dumps([case.model_dump() for case in exercise.test_cases]),
        ),
    )
    conn.commit()
    return exercise


def get_current_exercise(room: str) -> ExerciseDefinition:
    """El último ejercicio enviado a la sala o, si no hay ninguno, el de bienvenida."""
    row = conn.execute(
        "SELECT * FROM exercises WHERE room = ? ORDER BY created_at DESC, rowid DESC LIMIT 1",
        (room,),
    ).fetchone()
    if row is None:
        default = load_level(DEFAULT_LEVEL_ID)
        assert default is not None, "Falta data/levels/average.json"
        return default
    return _row_to_exercise(row)


def find_exercise(exercise_id: str) -> ExerciseDefinition | None:
    row = conn.execute("SELECT * FROM exercises WHERE id = ?", (exercise_id,)).fetchone()
    return _row_to_exercise(row) if row else load_level(exercise_id)


def to_public(exercise: ExerciseDefinition) -> Exercise:
    public = exercise.model_dump(exclude={"expected_output", "test_cases", "tests"})
    tests = [TestInput(name=c.name, assignments=c.assignments) for c in exercise.test_cases]
    return Exercise(**public, tests=tests)


def check_attempt(
    room: str,
    student: str,
    exercise_id: str,
    files: list[CodeFile],
    output: str,
    failed: bool,
    test_outputs: list[TestOutput],
) -> AttemptResult:
    """Compara la salida del alumno con la esperada y guarda el intento."""
    exercise = find_exercise(exercise_id)
    if exercise is None or exercise.expected_output is None:
        return AttemptResult(checked=False, success=False)
    # Ya resuelto: no se vuelve a corregir ni suma intentos
    if has_solved(room, student, exercise_id):
        return AttemptResult(checked=True, success=True)
    # Si el código no ha cambiado no puede estar arreglado, aunque la salida coincida: pasa en
    # ejercicios cuyos errores no se notan en lo que imprime el programa
    unchanged = code_signature(files) == code_signature(exercise.files)
    if exercise.test_cases:
        test_results = compare_test_outputs(exercise.test_cases, test_outputs)
        outputs_match = all(result.passed for result in test_results)
    else:
        # Ejercicios sin pruebas (de antes o sin IA): solo los datos del enunciado
        test_results = []
        outputs_match = not failed and same_output(output, exercise.expected_output)
    success = outputs_match and not unchanged
    conn.execute(
        "INSERT INTO attempts (room, student, level_id, program, success) VALUES (?, ?, ?, ?, ?)",
        (room, student, exercise_id, json.dumps([f.model_dump() for f in files]), int(success)),
    )
    conn.commit()
    return AttemptResult(checked=True, success=success, testResults=test_results)


def compare_test_outputs(cases: list[TestCase], outputs: list[TestOutput]) -> list[TestResult]:
    """Cada prueba pasa si el programa no ha fallado y ha impreso lo mismo que la solución."""
    results = []
    for index, case in enumerate(cases):
        received = outputs[index] if index < len(outputs) else None
        passed = (
            received is not None
            and not received.failed
            and same_output(received.output, case.expectedOutput)
        )
        results.append(TestResult(name=case.name, passed=passed))
    return results


def same_output(output: str, expected: str) -> bool:
    return normalize_output(output) == normalize_output(expected)


def has_solved(room: str, student: str, exercise_id: str) -> bool:
    row = conn.execute(
        "SELECT 1 FROM attempts WHERE room = ? AND student = ? AND level_id = ? AND success = 1",
        (room, student, exercise_id),
    ).fetchone()
    return row is not None


def code_signature(files: list[CodeFile]) -> str:
    """El código sin comentarios, líneas vacías ni espacios finales, para ver si ha cambiado."""
    parts = []
    for file in sorted(files, key=lambda f: f.name):
        lines = (re.sub(r"\s*#.*$", "", line).rstrip() for line in file.content.splitlines())
        parts.append(file.name + "\n" + "\n".join(line for line in lines if line))
    return "\n".join(parts)


def normalize_output(text: str) -> str:
    # Los espacios al final de línea o las líneas vacías del final no cuentan como error
    return "\n".join(line.rstrip() for line in text.strip().splitlines())


def _row_to_exercise(row: sqlite3.Row) -> ExerciseDefinition:
    return ExerciseDefinition(
        id=row["id"],
        title=row["title"],
        files=[CodeFile.model_validate(file) for file in json.loads(row["files"])],
        hints=json.loads(row["hints"]),
        expected_output=row["expected_output"],
        test_cases=[TestCase.model_validate(c) for c in json.loads(row["test_cases"] or "[]")],
    )
