import json
from pathlib import Path

from openai import OpenAIError
from pydantic import BaseModel

from .. import ai
from .agent_instructions import PROBLEM_MAKER, load_agent_instructions
from ..config import settings
from ..models import AssistantReply, AssistantRequest, CodeError, CodeFile

FALLBACK_PATH = Path(__file__).resolve().parents[1] / "data" / "assistant_fallback.json"

# Parte fija del prompt del agente que crea problemas. Las instrucciones editables están en
# data/agents/problem-maker.md; esto va siempre después porque el código depende de ello.
# El asistente habla con el PROFESOR: aquí sí puede señalar los errores.
TEACHER_ASSISTANT_FORMAT = """\
# Response format (mandatory)

- `files`: if you create or change the exercise, the complete files. If you only review the
  code, empty. Unless the teacher asks otherwise, a single file named `main.py`.
- `errors`: every error in the resulting code, with the file, the line number (starting at 1),
  the exact text of that line in `line_text` and a short explanation for the teacher. If there
  are no errors, empty.
- `reply`: 3 sentences at most, without repeating the code.
- Write `reply` and the error explanations in Spanish (Spain).
"""


# Modelos propios para la salida del modelo: sin límites de longitud, que el modo estricto
# de salida estructurada no admite.
class _DraftFile(BaseModel):
    name: str
    content: str


class _DraftError(BaseModel):
    file: str
    line: int
    line_text: str
    message: str


class _AssistantDraft(BaseModel):
    """Lo que devuelve el modelo, antes de recalcular las líneas."""

    reply: str
    files: list[_DraftFile]
    errors: list[_DraftError]


class AssistantUnavailableError(Exception):
    pass


async def ask_teacher_assistant(request: AssistantRequest) -> AssistantReply:
    if ai.client is None:
        return AssistantReply.model_validate_json(FALLBACK_PATH.read_text(encoding="utf-8"))
    try:
        response = await ai.client.responses.parse(
            model=settings.openai_model,
            instructions=build_teacher_assistant_prompt(request.files),
            input=[message.model_dump() for message in request.messages],
            text_format=_AssistantDraft,
        )
    except OpenAIError as error:
        raise AssistantUnavailableError(str(error)) from error
    draft = response.output_parsed
    if draft is None:
        raise AssistantUnavailableError("El modelo no ha devuelto una respuesta válida")
    new_files = [CodeFile(name=file.name, content=file.content) for file in draft.files]
    errors = [resolve_error(error, new_files or request.files) for error in draft.errors]
    return AssistantReply(reply=draft.reply, files=new_files, errors=errors)


def build_teacher_assistant_prompt(files: list[CodeFile]) -> str:
    instructions = load_agent_instructions(PROBLEM_MAKER)
    return f"{instructions}\n\n{TEACHER_ASSISTANT_FORMAT}{render_files(files)}"


def render_files(files: list[CodeFile]) -> str:
    """Ficheros con número de línea, para que el modelo pueda citar líneas con precisión."""
    if not files:
        return "\nThe teacher has no code yet."
    parts = ["\nThe teacher's current code:"]
    for file in files:
        numbered = "\n".join(
            f"{number:>3} | {line}" for number, line in enumerate(file.content.splitlines(), 1)
        )
        parts.append(f"--- {file.name} ---\n{numbered}")
    return "\n".join(parts)


def resolve_error(error: _DraftError, files: list[CodeFile]) -> CodeError:
    """Corrige el número de línea buscando el texto citado, porque los modelos cuentan mal."""
    file = next((f for f in files if f.name == error.file), files[0] if files else None)
    if file is None:
        return CodeError(file=error.file, line=max(error.line, 1), message=error.message)
    lines = file.content.splitlines()
    wanted = error.line_text.strip()
    matches = [number for number, line in enumerate(lines, 1) if wanted and line.strip() == wanted]
    if matches:
        line = min(matches, key=lambda number: abs(number - error.line))
    else:
        line = min(max(error.line, 1), max(len(lines), 1))
    return CodeError(file=file.name, line=line, message=error.message)
