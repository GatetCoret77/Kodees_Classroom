import ast

from openai import OpenAIError
from pydantic import BaseModel

from .. import ai
from ..config import settings
from ..models import CodeFile, TestAssignment, TestInput
from .teacher_assistant import AssistantUnavailableError, render_files

MAX_EXTRA_TESTS = 6

# Prompt del agente que diseña las pruebas. Solo propone datos de entrada: la salida esperada
# la calcula el navegador del profesor ejecutando la solución, nunca la IA.
TEST_CASES_PROMPT = """\
You design test cases for a Kodee Classroom exercise for secondary-school students.
You receive the corrected Python program. Its input data are top-level variables assigned at
module level (for example `notes = [7, 5, 9, 6, 8]`).

Create 3 to 5 extra test cases that replace those values, to check that a student's fix works
in general and not only with the original data. Prioritise edge cases:
- values exactly at the limit of any condition in the program (for example an average of
  exactly 5 if the program checks `>= 5`);
- a single element, repeated values, zeros, negative numbers, large numbers;
- data that make every branch of the program run at least once.

Rules:
- Only assign variables that already exist as top-level assignments in the program.
- Every value must be a valid Python literal (number, string, list, dict, tuple, bool).
- Only use values for which the corrected program runs without errors (for example, no empty
  list if the program divides by its length).
- Do not repeat the original data: it is always tested.

Response format (mandatory):
- `tests`: each test with `name` and `assignments` (a list of `variable` / `value` pairs).
- `name` is a short description in correct Spanish (5 words at most) of what makes THIS test's
  data special for THIS program, for example «Un solo elemento» or «Valor justo en el límite».
  Never copy these examples if they do not describe the data.
"""


class _DraftAssignment(BaseModel):
    variable: str
    value: str


class _DraftTest(BaseModel):
    name: str
    assignments: list[_DraftAssignment]


class _TestsDraft(BaseModel):
    tests: list[_DraftTest]


async def propose_test_cases(solution_files: list[CodeFile]) -> list[TestInput]:
    """Pruebas extra con casos límite. Sin IA no hay: se comprueba solo con el enunciado."""
    if ai.client is None:
        return []
    try:
        response = await ai.client.responses.parse(
            model=settings.openai_model,
            instructions=TEST_CASES_PROMPT,
            input=render_files(solution_files),
            text_format=_TestsDraft,
        )
    except OpenAIError as error:
        raise AssistantUnavailableError(str(error)) from error
    draft = response.output_parsed
    if draft is None:
        raise AssistantUnavailableError("El modelo no ha devuelto una respuesta válida")
    tests = [_to_test_input(test) for test in draft.tests]
    return [test for test in tests if test is not None][:MAX_EXTRA_TESTS]


def _to_test_input(test: _DraftTest) -> TestInput | None:
    """Descarta las pruebas con nombres de variable o valores que no son literales de Python."""
    assignments = []
    for assignment in test.assignments:
        if not assignment.variable.isidentifier():
            return None
        try:
            ast.literal_eval(assignment.value)
        except (ValueError, SyntaxError):
            return None
        assignments.append(TestAssignment(variable=assignment.variable, value=assignment.value))
    if not assignments or not test.name.strip():
        return None
    return TestInput(name=test.name.strip()[:80], assignments=assignments)
