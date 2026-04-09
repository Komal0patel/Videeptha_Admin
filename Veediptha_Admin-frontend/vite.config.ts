import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // NOTE: Admin Dashboard port is fixed to 5178.
    // Do not change this as other services depend on it.
    port: 5178,
    strictPort: true
  }
})
