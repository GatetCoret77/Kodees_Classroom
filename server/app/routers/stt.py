import os
from io import BytesIO
from pathlib import Path
from dotenv import load_dotenv
from fastapi import APIRouter, File, HTTPException, UploadFile
from elevenlabs.client import ElevenLabs
from elevenlabs.core import ApiError

ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

router = APIRouter()


@router.post("/api/stt")
async def speech_to_text(audio: UploadFile = File(...)):
    api_key = os.getenv("ELEVENLABS_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Falta ELEVENLABS_API_KEY en el archivo .env",
        )

    model_id = os.getenv("ELEVENLABS_STT_MODEL", "scribe_v2")

    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="El audio está vacío.")

    audio_file = BytesIO(audio_bytes)
    audio_file.name = audio.filename or "grabacion.webm"

    client = ElevenLabs(api_key=api_key)

    try:
        resultado = client.speech_to_text.convert(
            file=audio_file,
            model_id=model_id,
        )
        return {"text": resultado.text}
    except ApiError as e:
        raise HTTPException(
            status_code=e.status_code or 502,
            detail=f"Error de ElevenLabs: {e.body}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error interno al transcribir: {str(e)}",
        )