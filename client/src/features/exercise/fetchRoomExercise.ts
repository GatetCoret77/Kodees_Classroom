import type { StudentExercise } from '../../types'

/** Ejercicio actual de la sala y si este alumno ya lo ha resuelto (por si recarga la página). */
export async function fetchRoomExercise(room: string, student: string): Promise<StudentExercise> {
  const query = new URLSearchParams({ student })
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}/exercise?${query}`)
  if (!response.ok) throw new Error(`No s'ha pogut carregar l'exercici (${response.status})`)
  return response.json() as Promise<StudentExercise>
}
