import { useState } from 'react'
import type { ChatMessage, CodeError, CodeFile } from '../../types'
import { askAssistant } from './askAssistant'

// El servidor acepta 40 mensajes; con menos basta para el contexto y la petición es más barata
const MAX_HISTORY_MESSAGES = 20

export interface ChatEntry extends ChatMessage {
  id: number
  errors?: CodeError[]
  changedFiles?: string[]
  failed?: boolean
}

export interface TeacherAssistant {
  entries: ChatEntry[]
  waiting: boolean
  errorMarkers: CodeError[]
  send: (text: string) => Promise<void>
}

/** Conversación del profesor con la IA. El código generado se aplica con `onFilesGenerated`. */
export function useTeacherAssistant(files: CodeFile[], onFilesGenerated: (files: CodeFile[]) => void): TeacherAssistant {
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [waiting, setWaiting] = useState(false)
  const [errorMarkers, setErrorMarkers] = useState<CodeError[]>([])

  const addEntry = (entry: Omit<ChatEntry, 'id'>) =>
    setEntries((current) => [...current, { ...entry, id: current.length }])

  const send = async (text: string) => {
    const question: ChatMessage = { role: 'user', content: text }
    const history = [...entries.filter((entry) => !entry.failed), question]
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ role, content }) => ({ role, content }))
    addEntry(question)
    setWaiting(true)
    try {
      const answer = await askAssistant(history, files)
      if (answer.files.length > 0) onFilesGenerated(answer.files)
      setErrorMarkers(answer.errors)
      addEntry({
        role: 'assistant',
        content: answer.reply,
        errors: answer.errors,
        changedFiles: answer.files.map((file) => file.name),
      })
    } catch (error) {
      addEntry({ role: 'assistant', content: (error as Error).message, failed: true })
    } finally {
      setWaiting(false)
    }
  }

  return { entries, waiting, errorMarkers, send }
}
