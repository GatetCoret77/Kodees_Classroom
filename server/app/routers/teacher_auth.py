from fastapi import Header, HTTPException

from ..auth import identify_teacher


async def require_teacher(authorization: str = Header("")) -> str:
    """Dependencia de las rutas del profesor: exige un token de Auth0 válido."""
    token = authorization.removeprefix("Bearer ").strip() or None
    teacher = await identify_teacher(token)
    if teacher is None:
        raise HTTPException(status_code=401, detail="Tienes que iniciar sesión como profesor.")
    return teacher
