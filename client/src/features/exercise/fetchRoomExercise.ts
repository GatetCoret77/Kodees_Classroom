import type { StudentExercise } from '../../types'

/**
 * Ejercicio actual de la sala y si este alumno ya lo ha resuelto (por si recarga la página).
 * null si el profesor todavía no ha enviado ninguno: el alumno espera.
 */
export async function fetchRoomExercise(room: string, student: string): Promise<StudentExercise | null> {
  const query = new URLSearchParams({ student })
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}/exercise?${query}`)
  if (!response.ok) throw new Error(`No se ha podido cargar el ejercicio (${response.status})`)
  return response.json() as Promise<StudentExercise | null>
}
