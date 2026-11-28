from openai import AsyncOpenAI

from .config import settings

client: AsyncOpenAI | None = AsyncOpenAI(api_key=settings.openai_api_key) if settings.ai_enabled else None
MODEL = settings.openai_model
