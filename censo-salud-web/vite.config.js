import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,     // permite acceder desde otras computadoras en la red
    port: 5001,     // cambia aquí si prefieres otro (ej. 5000)
  },
  preview: {
    host: true,     // también aplica al modo preview (npm run preview)
    port: 5001,
  },
})
