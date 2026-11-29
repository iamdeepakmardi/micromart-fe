import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/users': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/api/products': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/categories': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/catalog': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/orders': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
      '/api/payments': {
        target: 'http://localhost:3003',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
