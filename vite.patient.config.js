import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Vite config for patient/ mobile & desktop web app
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    open: '/patient.html',
  },
  build: {
    outDir: 'dist-patient',
    rollupOptions: {
      input: 'patient.html',
    },
  },
});
