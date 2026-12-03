import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves this app from /recruitment-system/, so that stays the
// default. Set VITE_BASE in the build environment to serve from another path.
export default defineConfig({
  base: process.env.VITE_BASE || '/recruitment-system/',
  plugins: [react()],
})
