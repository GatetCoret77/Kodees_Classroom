/** true si algún profesor ha abierto una clase con ese código. */
export async function checkRoomExists(room: string): Promise<boolean> {
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}`)
  if (response.status === 404) return false
  if (!response.ok) throw new Error(`No se ha podido comprobar el código (${response.status})`)
  return true
}
