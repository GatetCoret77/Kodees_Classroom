import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Un solo .env en la raíz del proyecto: el cliente solo ve las variables VITE_*
  envDir: '..',
  server: {
    host: true, // accesible desde otros ordenadores del aula (misma red)
    proxy: {
      '/api': 'http://localhost:3001',
      '/socket.io': { target: 'http://localhost:3001', ws: true },
    },
  },
})
