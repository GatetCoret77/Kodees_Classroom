import { io, type Socket } from 'socket.io-client'
import type { ClientToServer, ServerToClient } from '../../../shared/types'

// Mismo origen: Vite hace proxy de /socket.io al servidor.
export const socket: Socket<ServerToClient, ClientToServer> = io()
