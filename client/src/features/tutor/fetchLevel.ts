import type { Level } from '../../types'

export async function fetchLevel(levelId: string): Promise<Level> {
  const response = await fetch(`/api/levels/${encodeURIComponent(levelId)}`)
  if (!response.ok) throw new Error(`No s'ha pogut carregar el problema (${response.status})`)
  return response.json() as Promise<Level>
}
