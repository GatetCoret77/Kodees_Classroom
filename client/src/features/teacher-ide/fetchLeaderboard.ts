import type { LeaderboardRow } from '../../types'

export async function fetchLeaderboard(room: string): Promise<LeaderboardRow[]> {
  const response = await fetch(`/api/rooms/${encodeURIComponent(room)}/leaderboard`)
  if (!response.ok) throw new Error(`No s'ha pogut carregar la classificació (${response.status})`)
  return response.json() as Promise<LeaderboardRow[]>
}
