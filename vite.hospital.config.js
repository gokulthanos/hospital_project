import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Vite config for hospital-overall/ staff & admin app
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    open: '/hospital.html',
  },
  build: {
    outDir: 'dist-hospital',
    rollupOptions: {
      input: 'hospital.html',
    },
  },
});
