import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Avoid watching harness state (browser profile etc.) on Windows, which can
  // be file-locked and crash Vite's watcher (EBUSY).
  server: {
    watch: {
      ignored: ['**/.doaid/**'],
    },
  },
})
