import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Относительный base, чтобы один и тот же dist/ работал и в корне домена, и в подпапке (GitHub Pages)
export default defineConfig({
  base: './',
  plugins: [react()],
})
