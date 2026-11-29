from fastapi import Header, HTTPException

from ..auth import NOT_SIGNED_IN, check_teacher


async def require_teacher(authorization: str = Header("")) -> str:
    """Dependencia de las rutas del profesor: token de Auth0 válido y con permiso de profesor."""
    token = authorization.removeprefix("Bearer ").strip() or None
    check = await check_teacher(token)
    if check.teacher is None:
        # 401: no ha iniciado sesión; 403: ha iniciado sesión pero su cuenta no es de profesor
        status = 401 if check.error == NOT_SIGNED_IN else 403
        raise HTTPException(status_code=status, detail=check.error)
    return check.teacher
