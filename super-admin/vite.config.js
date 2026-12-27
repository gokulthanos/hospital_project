import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5176,
    open: '/',
  },
  build: {
    outDir: 'dist-super-admin',
    rollupOptions: {
      input: 'index.html',
    },
  },
})
