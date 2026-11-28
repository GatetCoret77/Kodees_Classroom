import { io, type Socket } from 'socket.io-client'
import type { ClientToServer, ServerToClient } from '../types'
import { getAuthToken } from './authToken'

// Mismo origen: Vite hace proxy de /socket.io al servidor.
// En cada conexión se manda el token del profesor si lo hay (los alumnos no tienen).
export const socket: Socket<ServerToClient, ClientToServer> = io({
  auth: (send) => {
    getAuthToken()
      .then((token) => send(token ? { token } : {}))
      .catch(() => send({}))
  },
})

/** Vuelve a conectar para que el servidor reciba el token recién obtenido. */
export function reconnectWithToken(): Promise<void> {
  return new Promise((resolve) => {
    socket.once('connect', () => resolve())
    socket.disconnect().connect()
  })
}
