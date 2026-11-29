from openai import AsyncOpenAI

from .config import settings

client: AsyncOpenAI | None = (
    AsyncOpenAI(api_key=settings.openai_api_key) if settings.ai_enabled else None
)
MODEL = settings.openai_model

# Embeddings (radar de errores): Vultr Serverless Inference es compatible con la API de OpenAI,
# así que es el mismo cliente con otra URL. Si no está configurado, se usa OpenAI.
if settings.vultr_embeddings_enabled:
    embeddings_client: AsyncOpenAI | None = AsyncOpenAI(
        api_key=settings.vultr_inference_api_key, base_url=settings.vultr_inference_base_url
    )
    EMBEDDINGS_MODEL = settings.vultr_embeddings_model
    EMBEDDINGS_PROVIDER = "Vultr"
else:
    embeddings_client = client
    EMBEDDINGS_MODEL = settings.openai_embeddings_model
    EMBEDDINGS_PROVIDER = "OpenAI" if client else "ninguno"
