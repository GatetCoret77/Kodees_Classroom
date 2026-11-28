import asyncio

import jwt

from .config import settings

# Profesor único cuando Auth0 no está configurado (modo demo, como la app sin clave de IA)
DEMO_TEACHER = "demo"

# Claves públicas del tenant de Auth0 para verificar la firma de los tokens (se cachean)
_jwks = (
    jwt.PyJWKClient(f"https://{settings.auth0_domain}/.well-known/jwks.json")
    if settings.auth_enabled
    else None
)


async def identify_teacher(token: str | None) -> str | None:
    """Identificador del profesor (el `sub` de Auth0) si el token es válido; None si no lo es."""
    if _jwks is None:
        return DEMO_TEACHER
    if not token:
        return None
    try:
        # Descargar las claves es una llamada de red síncrona: fuera del bucle de eventos
        signing_key = await asyncio.to_thread(_jwks.get_signing_key_from_jwt, token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=settings.auth0_audience,
            issuer=f"https://{settings.auth0_domain}/",
        )
    except jwt.PyJWTError:
        return None
    return str(claims["sub"])
