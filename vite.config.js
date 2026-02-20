import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // /kling-api/* → https://api-singapore.klingai.com/* (CORS 우회)
      '/kling-api': {
        target: 'https://api-singapore.klingai.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/kling-api/, ''),
        secure: true,
      },
    },
  },
})
