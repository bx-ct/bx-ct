import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/bx-ct/', // ← nome do repositório
  build: {
    chunkSizeWarningLimit: 1000, // 1000 kB
  },
})