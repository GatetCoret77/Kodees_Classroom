import express from 'express'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import type { ClientToServer, ServerToClient, StudentState } from '../../shared/types'
import { aiEnabled } from './ai'
import './db'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, ai: aiEnabled })
})

const http = createServer(app)
const io = new Server<ClientToServer, ServerToClient>(http, { cors: { origin: '*' } })

// Estado en memoria por sala: room -> (socketId -> alumno)
const rooms = new Map<string, Map<string, StudentState>>()

function broadcastRoom(room: string) {
  const students = [...(rooms.get(room)?.values() ?? [])]
  io.to(`teacher:${room}`).emit('room:state', { room, students })
}

io.on('connection', (socket) => {
  socket.on('teacher:join', ({ room }) => {
    socket.join(`teacher:${room}`)
    if (!rooms.has(room)) rooms.set(room, new Map())
    broadcastRoom(room)
  })

  socket.on('student:join', ({ room, name }) => {
    socket.join(`student:${room}`)
    if (!rooms.has(room)) rooms.set(room, new Map())
    rooms.get(room)!.set(socket.id, { id: socket.id, name, levelId: null, status: 'idle', attempts: 0 })
    socket.data = { room }
    broadcastRoom(room)
  })

  socket.on('disconnect', () => {
    const room = (socket.data as { room?: string })?.room
    if (room && rooms.get(room)?.delete(socket.id)) broadcastRoom(room)
  })
})

const PORT = Number(process.env.PORT ?? 3001)
http.listen(PORT, '0.0.0.0', () => {
  console.log(`🕵️  server on http://localhost:${PORT}  (AI ${aiEnabled ? 'ON' : 'OFF — falta OPENAI_API_KEY'})`)
})
