import { useState } from 'react'
import type { ChatMessage, CodeError, CodeFile } from '../../types'
import { askAssistant } from './askAssistant'
import { publishExercise } from './publishExercise'

// El servidor acepta 40 mensajes; con menos basta para el contexto y la petición es más barata
const MAX_HISTORY_MESSAGES = 20

export interface ChatEntry extends ChatMessage {
  id: number
  errors?: CodeError[]
  changedFiles?: string[]
  /** Pistas que verán los alumnos, cuando el mensaje confirma un envío a la clase */
  publishedHints?: string[]
  failed?: boolean
}

export interface TeacherAssistant {
  entries: ChatEntry[]
  waiting: boolean
  errorMarkers: CodeError[]
  send: (text: string) => Promise<void>
  publishing: boolean
  publish: () => Promise<void>
}

/** Conversación del profesor con la IA. El código generado se aplica con `onFilesGenerated`. */
export function useTeacherAssistant(
  room: string,
  files: CodeFile[],
  onFilesGenerated: (files: CodeFile[]) => void,
): TeacherAssistant {
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [waiting, setWaiting] = useState(false)
  const [publishing, setPublishing] = useState(false)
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

  const publish = async () => {
    setPublishing(true)
    try {
      const published = await publishExercise(room, files)
      const checkNote = published.autoChecked
        ? `Es corregirà amb ${published.testNames.length} proves: ${published.testNames.join(', ')}.`
        : 'Sense IA no puc calcular la sortida correcta, així que no es corregirà automàticament.'
      addEntry({
        role: 'assistant',
        content: `Exercici «${published.title}» enviat a la classe. ${checkNote}`,
        publishedHints: published.hints,
      })
    } catch (error) {
      addEntry({ role: 'assistant', content: (error as Error).message, failed: true })
    } finally {
      setPublishing(false)
    }
  }

  return { entries, waiting, errorMarkers, send, publishing, publish }
}
