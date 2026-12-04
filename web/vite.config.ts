import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // VITE_USE_MOCK=false 일 때 /api 요청을 로컬 wrangler dev(기본 8787)로 넘겨요.
    proxy: { '/api': 'http://localhost:8787' },
  },
})
