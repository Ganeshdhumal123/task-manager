import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration with proxy forwarding /api and /health requests to Express on port 5000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
