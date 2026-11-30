import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En producción Firebase Hosting reescribe /api/** hacia Cloud Run (ver firebase.json);
// en desarrollo este proxy imita ese mismo origen, así no hace falta CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': process.env.API_URL || 'http://localhost:8080',
    },
  },
})
