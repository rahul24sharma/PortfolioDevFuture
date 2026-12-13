import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    /** three.js chunk (~510 kB) is lazy-loaded on desktop only, after idle. */
    chunkSizeWarningLimit: 600,
  },
})
