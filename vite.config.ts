import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Vercel은 루트(/) 기준, GitHub Pages는 저장소명(/seat-arrangement/) 기준
  base: process.env.VERCEL ? '/' : '/seat-arrangement/',
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  }
})
