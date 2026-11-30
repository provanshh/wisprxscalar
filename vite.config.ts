import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/** Where /api goes in dev: the API server's PORT from .env (same value the server reads), or API_PROXY_TARGET. */
function apiTarget(mode: string): string {
  const env = loadEnv(mode, rootDir, '');
  return env.API_PROXY_TARGET || `http://localhost:${env.PORT || 4001}`;
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: apiTarget(mode),
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    include: ['maplibre-gl'],
  },
  worker: {
    format: 'es',
  },
}));
