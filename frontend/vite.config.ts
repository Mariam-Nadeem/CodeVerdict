import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const tlsDir = process.env.CV_TLS_DIR

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: tlsDir
    ? {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,
        https: {
          key: readFileSync(`${tlsDir}/key.pem`),
          cert: readFileSync(`${tlsDir}/cert.pem`),
        },
        proxy: {
          '/api/v1': {
            target: 'http://127.0.0.1:3100',
            changeOrigin: false,
          },
        },
      }
    : undefined,
})
