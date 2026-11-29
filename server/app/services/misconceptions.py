import asyncio
import uuid
from collections import defaultdict

from pydantic import BaseModel

from .. import ai
from ..config import settings
from ..db import pool
from ..models import CodeFile, ExerciseDefinition, RadarGroup, TestOutput, TestResult
from .agent_instructions import GROUP_HINT, MISCONCEPTION_DETECTOR, load_agent_instructions
from .exercise_prep import HINT_RULES
from .exercises import code_signature, find_exercise
from .teacher_assistant import render_files

# Distancia coseno máxima entre dos descripciones para considerarlas el mismo error. Con frases
# cortas, las que dicen lo mismo con otras palabras suelen quedar por debajo de 0,3.
SAME_MISTAKE_DISTANCE = 0.3
UNCHANGED_LABEL = "Aún no ha cambiado el código"
# Salidas largas se recortan: para entender el error basta con el principio
MAX_OUTPUT_CHARS = 300
# Pista de reserva sin IA: genérica a propósito, para no dar pistas de la solución
FALLBACK_GROUP_HINT = (
    "Vuelve a ejecutar el programa y compara lo que imprime con lo que debería imprimir. "
    "Añade algún print() para ver qué valen las variables en cada paso: ¿alguna te sorprende?"
)

# Un solo análisis a la vez decide el grupo de cada ejercicio: si dos alumnos fallan a la vez con
# el mismo error y aún no hay grupo, sin esto cada uno crearía el suyo
_group_locks: defaultdict[tuple[str, str], asyncio.Lock] = defaultdict(asyncio.Lock)

MISCONCEPTION_FORMAT = """\
# Response format (mandatory)

- `misconception`: one sentence in Spanish (Spain), 12 words at most, for the teacher. Do not
  include literal values or names from the student's code (say «un número fijo», not «5»): two
  students with the same idea must get the same sentence.
- `symptom`: one sentence in Spanish (Spain) that a student could read: what goes wrong when the
  program runs (which result is wrong, in which cases), WITHOUT saying the cause or the fix.
  Example: «La media sale mal cuando la lista no tiene 4 notas».
- Both always in Spanish (Spain), even if the program's texts, comments or variable names are in
  another language.
"""

# Parte fija: la descripción del error ya dice cómo se arregla, y la pista no lo puede repetir
GROUP_HINT_RULES = """\
# About the fix (non-negotiable)

You receive what goes wrong for them, not why. Do not guess the fix and tell it: do not
mention the correct value, function, operator, variable or line they should write. Do not
mention any other mistake the program may have. Point to where to look and ask a question that
makes them test their own idea, for example with other data.

- Bad (gives the fix): «¿Has pensado en usar la longitud de la lista para dividir?»
- Bad (gives the fix): «¿Y si sumaras cada nota al total en vez de asignarla?»
- Good: «Prueba tu programa con una lista de solo 3 notas. ¿La media que sale tiene sentido?
  ¿De dónde sale el número entre el que divides?»
"""

# Segunda comprobación antes de enviar la pista: un modelo pequeño a veces se salta la regla
HINT_JUDGE_PROMPT = """\
You check hints for secondary-school programming students. You receive a hint and the
description of the student's mistake, which says what the fix is. Answer `reveals_fix` = true if
the hint states the fix: it names the correct value, function or operator, the code to write,
or repeats the description. Asking the student to look at a part of the program, to print a
variable or to try other data does NOT reveal the fix.

- Reveals: «Usa la longitud de la lista para dividir». «Suma cada nota al total».
- Does not reveal: «Imprime el total al acabar el bucle: ¿es lo que esperabas?».
  «Prueba con una lista de 3 notas: ¿la media tiene sentido?».
"""
MAX_HINT_ATTEMPTS = 4

GROUP_HINT_FORMAT = """\
# Response format (mandatory)

- `hint`: the hint in Spanish (Spain). The students will read it.
"""


class _MisconceptionDraft(BaseModel):
    misconception: str
    symptom: str


class _GroupHintDraft(BaseModel):
    hint: str


class _HintVerdict(BaseModel):
    reveals_fix: bool


async def analyze_failed_attempt(
    room: str,
    student: str,
    exercise: ExerciseDefinition,
    files: list[CodeFile],
    test_results: list[TestResult],
    test_outputs: list[TestOutput],
    failed: bool,
) -> None:
    """Describe el error del intento, lo convierte en vector y lo pone en su grupo del radar."""
    description, symptom = await describe_mistake(
        exercise, files, test_results, test_outputs, failed
    )
    embedding = await embed(description) if description != UNCHANGED_LABEL else None
    async with _group_locks[(room, exercise.id)]:
        group_id = await find_or_create_group(room, exercise.id, description, symptom, embedding)
        async with pool.connection() as conn:
            await conn.execute(
                "INSERT INTO misconceptions"
                " (room, exercise_id, student, group_id, description, embedding)"
                " VALUES (%s, %s, %s, %s, %s, %s::vector)",
                (room, exercise.id, student, group_id, description, _to_vector(embedding)),
            )


async def describe_mistake(
    exercise: ExerciseDefinition,
    files: list[CodeFile],
    test_results: list[TestResult],
    test_outputs: list[TestOutput],
    failed: bool,
) -> tuple[str, str]:
    """El error para el profesor y su síntoma (sin la solución) para escribir pistas."""
    if code_signature(files) == code_signature(exercise.files):
        return UNCHANGED_LABEL, "El programa todavía es el original"
    if ai.client is None:
        label = _fallback_label(test_results, failed)
        return label, label
    tests = _describe_tests(exercise, test_results, test_outputs)
    response = await ai.client.responses.parse(
        model=settings.openai_model,
        instructions=f"{load_agent_instructions(MISCONCEPTION_DETECTOR)}\n\n{MISCONCEPTION_FORMAT}",
        input=(
            f"Original program:{render_files(exercise.files)}\n\nStudent's program:"
            f"{render_files(files)}\n\nTests:\n{tests or '(no tests)'}\n"
            f"The program crashed: {'yes' if failed else 'no'}"
        ),
        text_format=_MisconceptionDraft,
    )
    draft = response.output_parsed
    if draft is None:
        label = _fallback_label(test_results, failed)
        return label, label
    return draft.misconception.strip()[:200], draft.symptom.strip()[:200]


async def embed(text: str) -> list[float] | None:
    if ai.embeddings_client is None:
        return None
    response = await ai.embeddings_client.embeddings.create(model=ai.EMBEDDINGS_MODEL, input=text)
    return response.data[0].embedding


async def find_or_create_group(
    room: str, exercise_id: str, label: str, symptom: str, embedding: list[float] | None
) -> str:
    """El grupo con el error más parecido (por vector) o, si ninguno se parece, uno nuevo."""
    async with pool.connection() as conn:
        if embedding is not None:
            nearest = await (
                await conn.execute(
                    "SELECT group_id, min(embedding <=> %(e)s::vector) AS distance"
                    " FROM misconceptions WHERE room = %(room)s AND exercise_id = %(ex)s"
                    " AND embedding IS NOT NULL AND vector_dims(embedding) = %(dims)s"
                    " GROUP BY group_id ORDER BY distance LIMIT 1",
                    {"e": _to_vector(embedding), "room": room, "ex": exercise_id,
                     "dims": len(embedding)},
                )
            ).fetchone()
            if nearest and nearest["distance"] <= SAME_MISTAKE_DISTANCE:
                return str(nearest["group_id"])
        else:
            same_label = await (
                await conn.execute(
                    "SELECT id FROM misconception_groups"
                    " WHERE room = %s AND exercise_id = %s AND label = %s LIMIT 1",
                    (room, exercise_id, label),
                )
            ).fetchone()
            if same_label:
                return str(same_label["id"])
        group_id = uuid.uuid4().hex[:10]
        await conn.execute(
            "INSERT INTO misconception_groups (id, room, exercise_id, label, symptom)"
            " VALUES (%s, %s, %s, %s, %s)",
            (group_id, room, exercise_id, label, symptom),
        )
    return group_id


# Cada alumno cuenta solo por su último intento fallido, y no cuenta si ya lo ha resuelto
RADAR_QUERY = """
WITH latest AS (
    SELECT DISTINCT ON (student) student, group_id
    FROM misconceptions WHERE room = %(room)s AND exercise_id = %(ex)s
    ORDER BY student, created_at DESC
)
SELECT g.id, g.label, array_agg(l.student ORDER BY l.student) AS students
FROM latest l JOIN misconception_groups g ON g.id = l.group_id
WHERE NOT EXISTS (
    SELECT 1 FROM attempts a
    WHERE a.room = %(room)s AND a.level_id = %(ex)s AND a.student = l.student AND a.success
)
GROUP BY g.id, g.label, g.created_at
ORDER BY count(*) DESC, g.created_at
"""


async def get_radar(room: str, exercise_id: str) -> list[RadarGroup]:
    async with pool.connection() as conn:
        cursor = await conn.execute(RADAR_QUERY, {"room": room, "ex": exercise_id})
        rows = await cursor.fetchall()
    return [RadarGroup(id=r["id"], label=r["label"], students=list(r["students"])) for r in rows]


async def write_group_hint(room: str, group_id: str) -> tuple[list[str], str] | None:
    """Pista para los alumnos que siguen en este grupo. None si el grupo no existe."""
    async with pool.connection() as conn:
        group = await (
            await conn.execute(
                "SELECT exercise_id, label, symptom FROM misconception_groups"
                " WHERE id = %s AND room = %s",
                (group_id, room),
            )
        ).fetchone()
    if group is None:
        return None
    groups = await get_radar(room, group["exercise_id"])
    current = next((candidate for candidate in groups if candidate.id == group_id), None)
    students = current.students if current else []
    exercise = await find_exercise(group["exercise_id"])
    if ai.client is None or exercise is None or group["label"] == UNCHANGED_LABEL:
        return students, FALLBACK_GROUP_HINT
    for _ in range(MAX_HINT_ATTEMPTS):
        hint = await _draft_group_hint(exercise, group["symptom"] or group["label"])
        if hint and not await _reveals_fix(hint, group["label"]):
            return students, hint
    return students, FALLBACK_GROUP_HINT


async def _draft_group_hint(exercise: ExerciseDefinition, symptom: str) -> str | None:
    assert ai.client is not None
    response = await ai.client.responses.parse(
        model=settings.openai_model,
        instructions=(
            f"{load_agent_instructions(GROUP_HINT)}\n\n{HINT_RULES}\n{GROUP_HINT_RULES}\n"
            f"{GROUP_HINT_FORMAT}"
        ),
        input=f"Program:{render_files(exercise.files)}\n\nWhat goes wrong for them: {symptom}",
        text_format=_GroupHintDraft,
    )
    draft = response.output_parsed
    return draft.hint.strip() if draft else None


async def _reveals_fix(hint: str, mistake: str) -> bool:
    assert ai.client is not None
    response = await ai.client.responses.parse(
        model=settings.openai_model,
        instructions=HINT_JUDGE_PROMPT,
        input=f"Hint: {hint}\n\nMistake description: {mistake}",
        text_format=_HintVerdict,
    )
    verdict = response.output_parsed
    # Ante la duda (sin respuesta), mejor no enviarla
    return verdict is None or verdict.reveals_fix


def _describe_tests(
    exercise: ExerciseDefinition, results: list[TestResult], outputs: list[TestOutput]
) -> str:
    """Cada prueba con lo que debía salir y lo que ha salido: lo que más ayuda a ver el error."""
    lines = []
    for index, result in enumerate(results):
        case = exercise.test_cases[index] if index < len(exercise.test_cases) else None
        received = outputs[index] if index < len(outputs) else None
        data = ", ".join(f"{a.variable} = {a.value}" for a in case.assignments) if case else ""
        expected = case.expectedOutput.strip()[:MAX_OUTPUT_CHARS] if case else "?"
        got = "(crashed)" if received is None or received.failed else received.output.strip()
        verdict = "passed" if result.passed else "FAILED"
        lines.append(
            f"- {result.name} ({data or 'original data'}): {verdict};"
            f" expected «{expected}», got «{got[:MAX_OUTPUT_CHARS]}»"
        )
    return "\n".join(lines)


def _fallback_label(test_results: list[TestResult], failed: bool) -> str:
    """Sin IA: agrupa por qué pruebas fallan, que ya dice bastante del error."""
    failing = [result.name for result in test_results if not result.passed]
    if failing:
        return "Falla en: " + ", ".join(failing[:3])
    return "El programa da un error al ejecutarse" if failed else "La salida no es la esperada"


def _to_vector(embedding: list[float] | None) -> str | None:
    if embedding is None:
        return None
    return "[" + ",".join(f"{value:.6f}" for value in embedding) + "]"

