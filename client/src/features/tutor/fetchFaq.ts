import type { FaqItem } from '../../types'

export async function fetchFaq(): Promise<FaqItem[]> {
  const response = await fetch('/api/faq')
  if (!response.ok) throw new Error(`No s'han pogut carregar les preguntes (${response.status})`)
  return response.json() as Promise<FaqItem[]>
}
