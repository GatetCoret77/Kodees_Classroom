from pathlib import Path

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    # Cadena de conexión de PostgreSQL (Tiger Data). Va en .env, nunca en el código
    database_url: str = ""
    # Auth0 (login del profesor). Se leen las mismas variables VITE_* que usa el cliente,
    # así están en un solo sitio del .env
    auth0_domain: str = Field(
        "", validation_alias=AliasChoices("AUTH0_DOMAIN", "VITE_AUTH0_DOMAIN")
    )
    auth0_audience: str = Field(
        "", validation_alias=AliasChoices("AUTH0_AUDIENCE", "VITE_AUTH0_AUDIENCE")
    )
    # Embeddings del radar de errores: Vultr Serverless Inference si tiene clave y modelo
    # (el modelo se elige en la consola de Vultr); si no, OpenAI con la clave de arriba
    vultr_inference_api_key: str = ""
    vultr_inference_base_url: str = "https://api.vultrinference.com/v1"
    vultr_embeddings_model: str = ""
    openai_embeddings_model: str = "text-embedding-3-small"
    # Cliente compilado (npm run build). En producción lo sirve el propio servidor
    static_dir: str = str(ROOT / "client" / "dist")

    @property
    def ai_enabled(self) -> bool:
        return bool(self.openai_api_key)

    @property
    def vultr_embeddings_enabled(self) -> bool:
        return bool(self.vultr_inference_api_key and self.vultr_embeddings_model)

    @property
    def auth_enabled(self) -> bool:
        """Sin Auth0 configurado la app funciona en modo demo: cualquiera puede ser profesor."""
        return bool(self.auth0_domain and self.auth0_audience)


settings = Settings()
