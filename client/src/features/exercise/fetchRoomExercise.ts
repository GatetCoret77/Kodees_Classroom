import type { Exercise } from '../../types'

export async function fetchRoomExercise(room: string): Promise<Exercise> {
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}/exercise`)
  if (!response.ok) throw new Error(`No s'ha pogut carregar l'exercici (${response.status})`)
  return response.json() as Promise<Exercise>
}
