import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        timeout: 60000,
      },
      '/socket.io': {
        target: 'http://127.0.0.1:5000',
        ws: true,
        timeout: 60000,
      },
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        timeout: 60000,
      },
    },
  },

  test: {
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
    globals: true,
    coverage: {
      reporter: ['text', 'html'],
      exclude: ['node_modules/', 'src/tests/'],
    },
  },

});
