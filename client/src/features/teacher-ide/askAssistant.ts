import { authHeaders } from '../../lib/authToken'
import type { AssistantReply, ChatMessage, CodeFile } from '../../types'

export async function askAssistant(messages: ChatMessage[], files: CodeFile[]): Promise<AssistantReply> {
  const response = await fetch('/api/teacher/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ messages, files }),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { detail?: unknown } | null
    throw new Error(typeof body?.detail === 'string' ? body.detail : `Error del servidor (${response.status})`)
  }
  return response.json() as Promise<AssistantReply>
}
