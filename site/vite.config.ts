import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Em desenvolvimento, chamadas a /api são repassadas para a API Spring Boot.
// Em produção o nginx faz o mesmo (mesmo domínio), por isso o front só usa URLs relativas.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
