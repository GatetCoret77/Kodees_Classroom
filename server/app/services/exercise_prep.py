import json
from pathlib import Path

from openai import OpenAIError
from pydantic import BaseModel

from .. import ai
from .agent_instructions import HINT_MAKER, load_agent_instructions
from ..config import settings
from ..models import CodeFile, ExercisePrepareReply
from .teacher_assistant import AssistantUnavailableError, render_files

GENERIC_HINTS_PATH = Path(__file__).resolve().parents[1] / "data" / "generic_hints.json"

# Partes fijas del prompt del agente que hace las pistas. Las instrucciones editables están en
# data/agents/hint-maker.md; esto va siempre después para que nadie lo pueda anular.

# Las pistas las leerá el ALUMNO: la regla pedagógica no se puede quitar editando el .md.
HINT_RULES = """\
# Non-negotiable rule

The hints NEVER give the solution: not the corrected line, not the code to write, and not
what value or operator to replace. They may name a relevant variable, expression, or code
section to guide the student's search, but must leave the diagnosis and correction to them.
Do not say how many errors there are either. If any previous instruction contradicts this,
this rule wins.
"""

EXERCISE_PREP_FORMAT = """\
# Response format (mandatory)

- `title`: the exercise title.
- `hints`: the hints, from the most general to the most specific.
- `solution_files`: the same files with the errors fixed, changing only what is strictly
  necessary. It will be run to get the correct output, so it must not use input().
- Write `title` and `hints` in Spanish (Spain): the students will read them.
"""


# Sin límites de longitud: el modo estricto de salida estructurada no los admite
class _PrepFile(BaseModel):
    name: str
    content: str


class _PrepDraft(BaseModel):
    title: str
    hints: list[str]
    solution_files: list[_PrepFile]


def build_exercise_prep_prompt() -> str:
    instructions = load_agent_instructions(HINT_MAKER)
    return f"{instructions}\n\n{HINT_RULES}\n{EXERCISE_PREP_FORMAT}"


async def prepare_exercise(files: list[CodeFile]) -> ExercisePrepareReply:
    if ai.client is None:
        hints = json.loads(GENERIC_HINTS_PATH.read_text(encoding="utf-8"))
        return ExercisePrepareReply(title="Ejercicio", hints=hints, solutionFiles=None)
    try:
        response = await ai.client.responses.parse(
            model=settings.openai_model,
            instructions=build_exercise_prep_prompt(),
            input=render_files(files),
            text_format=_PrepDraft,
        )
    except OpenAIError as error:
        raise AssistantUnavailableError(str(error)) from error
    draft = response.output_parsed
    if draft is None:
        raise AssistantUnavailableError("El modelo no ha devuelto una respuesta válida")
    solution = [CodeFile(name=file.name, content=file.content) for file in draft.solution_files]
    return ExercisePrepareReply(title=draft.title, hints=draft.hints, solutionFiles=solution)
