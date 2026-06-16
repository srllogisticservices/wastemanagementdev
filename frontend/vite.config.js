import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.FRONTEND_PORT || env.VITE_PORT || 5000)
  const apiBackend = env.VITE_API_BACKEND || 'http://127.0.0.1:5001'

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port,
      strictPort: true,
      proxy: {
        '/api': {
          target: apiBackend,
          changeOrigin: true,
        },
        '/admin': {
          target: apiBackend,
          changeOrigin: true,
        },
      },
    },
  }
})
