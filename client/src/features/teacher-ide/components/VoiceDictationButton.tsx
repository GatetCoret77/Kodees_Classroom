import { LoaderCircle, Mic, Square } from 'lucide-react'
import { useRef, useState } from 'react'

interface VoiceDictationButtonProps {
    onTranscript: (texto: string) => void
    disabled?: boolean
}

type EstadoGrabacion = 'idle' | 'recording' | 'transcribing'

export function VoiceDictationButton({ onTranscript, disabled }: VoiceDictationButtonProps) {
    const [estado, setEstado] = useState<EstadoGrabacion>('idle')
    const [error, setError] = useState<string | null>(null)

    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])

    const empezarGrabacion = async () => {
        setError(null)
        try {
            // 1. Pedimos permiso al navegador para usar el micrófono
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

            // 2. Creamos la grabadora
            const mediaRecorder = new MediaRecorder(stream)
            mediaRecorderRef.current = mediaRecorder
            chunksRef.current = []

            // 3. Guardamos cada trozo de audio que va llegando
            mediaRecorder.ondataavailable = (evento) => {
                if (evento.data.size > 0) {
                    chunksRef.current.push(evento.data)
                }
            }

            // 4. Cuando se pulsa "Parar", apagamos el micro y enviamos el audio
            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach((track) => track.stop())
                const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
                await enviarAudioAlServidor(audioBlob)
            }

            mediaRecorder.start()
            setEstado('recording')
        } catch (err) {
            console.error('Error al acceder al micrófono:', err)
            setError('No se ha podido acceder al micrófono')
            setEstado('idle')
        }
    }

    const pararGrabacion = () => {
        if (mediaRecorderRef.current && estado === 'recording') {
            mediaRecorderRef.current.stop()
            setEstado('transcribing')
        }
    }

    const enviarAudioAlServidor = async (audioBlob: Blob) => {
        try {
            const formData = new FormData()
            formData.append('audio', audioBlob, 'dictado.webm')

            // Llamamos directamente al servidor FastAPI en el puerto 3001
            const respuesta = await fetch('http://localhost:3001/api/stt', {
                method: 'POST',
                body: formData,
            })

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                throw new Error(datos.detail || 'Error al transcribir el audio')
            }

            if (datos.text) {
                onTranscript(datos.text)
            }
        } catch (err: unknown) {
            console.error('Error al enviar el audio:', err)
            setError(err instanceof Error ? err.message : 'Error de conexión con el servidor')
        } finally {
            setEstado('idle')
        }
    }

    const textoBoton = {
        idle: 'Hablar',
        recording: 'Parar',
        transcribing: 'Transcribiendo...',
    }[estado]
    const IconoBoton = { idle: Mic, recording: Square, transcribing: LoaderCircle }[estado]

    return (
        <div className="flex flex-col items-end">
            <button
                type="button"
                onClick={estado === 'recording' ? pararGrabacion : empezarGrabacion}
                disabled={disabled || estado === 'transcribing'}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-white transition disabled:opacity-40 ${
                    estado === 'recording'
                        ? 'animate-pulse bg-red-600 hover:bg-red-700'
                        : estado === 'transcribing'
                            ? 'cursor-not-allowed bg-ide-muted'
                            : 'border border-ide-border bg-ide-bg hover:border-ide-accent hover:bg-ide-hover'
                }`}
            >
                <IconoBoton
                    aria-hidden="true"
                    className={`size-4 ${estado === 'transcribing' ? 'animate-spin' : ''}`}
                    fill={estado === 'recording' ? 'currentColor' : 'none'}
                />
                {textoBoton}
            </button>
            {error && <span className="mt-1 text-xs text-red-400">{error}</span>}
        </div>
    )
}