import json
from pathlib import Path

from ..models import Level

LEVELS_DIR = Path(__file__).resolve().parents[1] / "data" / "levels"


def load_level(level_id: str) -> Level | None:
    # El id viene del cliente: solo aceptamos nombres simples para no salir de LEVELS_DIR.
    if not level_id.replace("-", "").replace("_", "").isalnum():
        return None
    path = LEVELS_DIR / f"{level_id}.json"
    if not path.is_file():
        return None
    return Level.model_validate(json.loads(path.read_text(encoding="utf-8")))
