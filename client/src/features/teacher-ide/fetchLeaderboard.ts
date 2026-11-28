import type { LeaderboardRow } from '../../types'

export async function fetchLeaderboard(room: string): Promise<LeaderboardRow[]> {
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}/leaderboard`)
  if (!response.ok) throw new Error(`No se ha podido cargar la clasificación (${response.status})`)
  return response.json() as Promise<LeaderboardRow[]>
}
