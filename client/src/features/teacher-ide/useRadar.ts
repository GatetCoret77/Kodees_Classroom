import { useEffect, useState } from 'react'
import { socket } from '../../lib/socket'
import type { RadarGroup, RadarState } from '../../types'

const HINT_TIMEOUT_MS = 60_000

export interface SentHint {
  students: number
  text: string
}

export interface Radar {
  groups: RadarGroup[]
  /** Grupo al que se está enviando una pista ahora mismo */
  sendingGroupId: string | null
  /** Última pista enviada a cada grupo */
  sentHints: Record<string, SentHint>
  error: string | null
  sendHint: (groupId: string) => Promise<void>
}

/** Radar de errores de la sala, en directo. Solo cuando el profesor ya ha entrado en su sala. */
export function useRadar(room: string, joined: boolean): Radar {
  const [state, setState] = useState<RadarState>({ exerciseId: null, groups: [] })
  const [sendingGroupId, setSendingGroupId] = useState<string | null>(null)
  const [sentHints, setSentHints] = useState<Record<string, SentHint>>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!joined) return
    const onUpdate = (next: RadarState) => setState(next)
    socket.on('radar:update', onUpdate)
    socket.emit('radar:request', { room }, (current) => {
      if ('error' in current) setError(current.error)
      else setState(current)
    })
    return () => {
      socket.off('radar:update', onUpdate)
    }
  }, [room, joined])

  // Ejercicio nuevo: las pistas enviadas eran del anterior
  useEffect(() => setSentHints({}), [state.exerciseId])

  const sendHint = async (groupId: string) => {
    setSendingGroupId(groupId)
    setError(null)
    try {
      const result = await socket.timeout(HINT_TIMEOUT_MS).emitWithAck('radar:hint-group', { room, groupId })
      if (result.error) throw new Error(result.error)
      setSentHints((current) => ({ ...current, [groupId]: { students: result.sent ?? 0, text: result.hint ?? '' } }))
    } catch (sendError) {
      setError((sendError as Error).message)
    } finally {
      setSendingGroupId(null)
    }
  }

  return { groups: state.groups, sendingGroupId, sentHints, error, sendHint }
}
