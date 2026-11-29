import re
from pathlib import Path

AGENTS_DIR = Path(__file__).resolve().parents[1] / "data" / "agents"

PROBLEM_MAKER = "problem-maker"
HINT_MAKER = "hint-maker"
MISCONCEPTION_DETECTOR = "misconception-detector"
GROUP_HINT = "group-hint"

_HTML_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)


def load_agent_instructions(agent: str) -> str:
    """Instrucciones editables de un agente (data/agents/<agent>.md), sin los comentarios.

    Se leen en cada petición para que los cambios en el .md se apliquen sin reiniciar.
    """
    text = (AGENTS_DIR / f"{agent}.md").read_text(encoding="utf-8")
    return _HTML_COMMENT.sub("", text).strip()
