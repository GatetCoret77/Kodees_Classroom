import asyncio
from dataclasses import dataclass

import jwt

from .config import settings

# Profesor único cuando Auth0 no está configurado (modo demo, como la app sin clave de IA)
DEMO_TEACHER = "demo"

NOT_SIGNED_IN = "Tienes que iniciar sesión como profesor."
NO_TEACHER_PERMISSION = (
    "Tu cuenta no tiene permiso de profesor. Pide acceso a quien administra Kodee Classroom."
)

# Claves públicas del tenant de Auth0 para verificar la firma de los tokens (se cachean)
_jwks = (
    jwt.PyJWKClient(f"https://{settings.auth0_domain}/.well-known/jwks.json")
    if settings.auth_enabled
    else None
)


@dataclass(frozen=True)
class TeacherCheck:
    """Quién es el profesor (el `sub` de Auth0) o, si no puede actuar como tal, por qué."""

    teacher: str | None
    error: str | None = None


async def check_teacher(token: str | None) -> TeacherCheck:
    if _jwks is None:
        return TeacherCheck(teacher=DEMO_TEACHER)
    claims = await _verified_claims(token) if token else None
    if claims is None:
        return TeacherCheck(teacher=None, error=NOT_SIGNED_IN)
    # Con RBAC, Auth0 pone en el token los permisos del rol que tiene asignado el usuario
    permission = settings.auth0_teacher_permission
    if permission and permission not in claims.get("permissions", []):
        return TeacherCheck(teacher=None, error=NO_TEACHER_PERMISSION)
    return TeacherCheck(teacher=str(claims["sub"]))


async def _verified_claims(token: str) -> dict | None:
    """El contenido del token si la firma, la audiencia y el emisor son correctos."""
    assert _jwks is not None
    try:
        # Descargar las claves es una llamada de red síncrona: fuera del bucle de eventos
        signing_key = await asyncio.to_thread(_jwks.get_signing_key_from_jwt, token)
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=settings.auth0_audience,
            issuer=f"https://{settings.auth0_domain}/",
        )
    except jwt.PyJWTError:
        return None
