import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Forward all /api/* calls to the Express backend
      '/api': {
        target:      'http://localhost:3001',
        changeOrigin: true,
      },
      // Forward /outputs/* for stego file downloads
      '/outputs': {
        target:      'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
