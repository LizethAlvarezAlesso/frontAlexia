import { fileURLToPath, URL } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

const DEFAULT_API_PROXY_TARGET = 'http://localhost:3000';

export default defineConfig(({ mode }) => {
  // Sin prefijo VITE_: solo lo usa el servidor de desarrollo, nunca llega al bundle.
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@app': src('app'),
        '@layouts': src('layouts'),
        '@features': src('features'),
        '@shared': src('shared'),
      },
    },
    server: {
      // Mismo origen en desarrollo: el navegador habla solo con Vite y Vite reenvía /api al backend.
      // Así las cookies de sesión son first-party y no hace falta CORS (igual que en producción
      // detrás de un único origen).
      proxy: {
        '/api': { target: API_PROXY_TARGET || DEFAULT_API_PROXY_TARGET, changeOrigin: false },
      },
    },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: './src/shared/testing/setup.ts',
      // Las pruebas usan siempre los adaptadores de demostración, aunque el `.env` local apunte al backend.
      env: { VITE_USE_MOCKS: 'true' },
      // Las pruebas que escriben en formularios superan los 5 s por defecto cuando corren en paralelo.
      testTimeout: 20_000,
    },
  };
});
