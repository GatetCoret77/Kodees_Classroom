from pathlib import Path

from starlette.exceptions import HTTPException
from starlette.responses import Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope


class SinglePageApp(StaticFiles):
    """Sirve el cliente compilado. Las rutas de React (/student, /teacher/ide…) no son ficheros:
    si no existe el fichero pedido, se devuelve index.html y React Router hace el resto."""

    async def get_response(self, path: str, scope: Scope) -> Response:
        try:
            return await super().get_response(path, scope)
        except HTTPException as error:
            if error.status_code != 404 or path.startswith("api/"):
                raise
            return await super().get_response("index.html", scope)


def has_built_client(directory: str) -> bool:
    return (Path(directory) / "index.html").is_file()
