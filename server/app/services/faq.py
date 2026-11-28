import json
from pathlib import Path

from ..models import FaqItem

FAQ_PATH = Path(__file__).resolve().parents[1] / "data" / "faq.json"


def load_faq() -> list[FaqItem]:
    items = json.loads(FAQ_PATH.read_text(encoding="utf-8"))
    return [FaqItem.model_validate(item) for item in items]
