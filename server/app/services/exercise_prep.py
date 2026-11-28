import json
from pathlib import Path

from openai import OpenAIError
from pydantic import BaseModel

from .. import ai
from ..config import settings
from ..models import CodeFile, ExercisePrepareReply
from .teacher_assistant import AssistantUnavailableError, render_files

GENERIC_HINTS_PATH = Path(__file__).resolve().parents[1] / "data" / "generic_hints.json"

# Las pistas las leerá el ALUMNO: aquí manda la regla pedagógica de no dar la solución.
EXERCISE_PREP_PROMPT = """\
Preparas un ejercicio de Kodee Classroom para alumnos de secundaria. Recibes un programa de
Python con errores que el profesor va a enviar a la clase. Devuelve:

- `title`: un título corto en catalán (máximo 6 palabras) que describa qué hace el programa,
  sin mencionar los errores.
- `hints`: de 3 a 4 pistas en catalán, graduadas de más general a más concreta. Son pistas
  socráticas: hacen preguntas y dicen dónde mirar, pero NUNCA dan la solución, ni la línea
  corregida, ni el código que hay que escribir. Tampoco digas cuántos errores hay.
- `solution_files`: los mismos ficheros con los errores corregidos, cambiando solo lo
  imprescindible. Se ejecutará para obtener la salida correcta, así que no puede usar input().
"""


# Sin límites de longitud: el modo estricto de salida estructurada no los admite
class _PrepFile(BaseModel):
    name: str
    content: str


class _PrepDraft(BaseModel):
    title: str
    hints: list[str]
    solution_files: list[_PrepFile]


async def prepare_exercise(files: list[CodeFile]) -> ExercisePrepareReply:
    if ai.client is None:
        hints = json.loads(GENERIC_HINTS_PATH.read_text(encoding="utf-8"))
        return ExercisePrepareReply(title="Exercici", hints=hints, solutionFiles=None)
    try:
        response = await ai.client.responses.parse(
            model=settings.openai_model,
            instructions=EXERCISE_PREP_PROMPT,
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
