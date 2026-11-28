import json
from pathlib import Path

from openai import OpenAIError
from pydantic import BaseModel

from .. import ai
from ..config import settings
from ..models import AssistantReply, AssistantRequest, CodeError, CodeFile

FALLBACK_PATH = Path(__file__).resolve().parents[1] / "data" / "assistant_fallback.json"

# El asistente habla con el PROFESOR, no con los alumnos: aquí sí puede señalar los errores.
# La regla de no dar la solución aplica al tutor del alumno, no a este asistente.
TEACHER_ASSISTANT_PROMPT = """\
Eres el asistente de un profesor de programación de secundaria en Kodee Classroom.
Hablas con el PROFESOR, nunca con alumnos, así que puedes explicar los errores con detalle.

Puedes hacer dos cosas:
1. Crear o modificar ejercicios. Si el profesor pide un programa con errores, escribe un
   programa de Python corto (10-30 líneas) para principiantes con exactamente los errores
   pedidos (si no dice cuántos, 2 o 3). Deben ser errores típicos de alumno: acumulador mal
   inicializado o sobrescrito, off-by-one en range, condición invertida, indentación, tipos
   (str + int), variable sin definir... El código NO puede tener comentarios que delaten o
   insinúen los errores. Devuelve en `files` los ficheros completos.
2. Revisar el código actual. Si pregunta dónde están los errores, analízalo y NO lo cambies:
   `files` debe ir vacío.

En los dos casos, pon en `errors` cada error del código resultante: fichero, número de línea
(empezando por 1), el texto exacto de esa línea en `line_text` y una explicación breve para el
profesor. Si no hay errores, `errors` vacío.

Escribe en catalán `reply` y las explicaciones de `errors`. En `reply` usa 3 frases como mucho
y no repitas el código.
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
            instructions=TEACHER_ASSISTANT_PROMPT + render_files(request.files),
            input=[message.model_dump() for message in request.messages],
            text_format=_AssistantDraft,
        )
    except OpenAIError as error:
        raise AssistantUnavailableError(str(error)) from error
    draft = response.output_parsed
    if draft is None:
        raise AssistantUnavailableError("El model no ha retornat una resposta vàlida")
    new_files = [CodeFile(name=file.name, content=file.content) for file in draft.files]
    errors = [resolve_error(error, new_files or request.files) for error in draft.errors]
    return AssistantReply(reply=draft.reply, files=new_files, errors=errors)


def render_files(files: list[CodeFile]) -> str:
    """Ficheros con número de línea, para que el modelo pueda citar líneas con precisión."""
    if not files:
        return "\nEl profesor todavía no tiene código."
    parts = ["\nCódigo actual del profesor:"]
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
