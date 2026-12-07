import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

// Mirror deployed HTTP headers in production preview, without changing the dev server.
const vercelConfig = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
const previewHeaders = Object.fromEntries(
  vercelConfig.headers.find(rule => rule.source === '/(.*)').headers
    .map(({ key, value }) => [key, value])
)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': '/src' }
  },
  preview: {
    headers: previewHeaders
  }
})
