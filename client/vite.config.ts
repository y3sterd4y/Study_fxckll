import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy para las llamadas a la API
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    },
    // Configuración para que el HMR de Vite funcione en Cloud Workstations
    hmr: {
      protocol: 'wss',
      clientPort: 443
    }
  }
})
