import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { watch: { ignored: ['**/tests/e2e/**', '**/coverage/**'] } },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage', 'firebase/app-check'],
          react: ['react', 'react-dom', 'react-router-dom']
        }
      }
    }
  }
})
