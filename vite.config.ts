import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Con base './' las imágenes se resuelven contra la URL del player y se rompen; se incrustan en el JS.
    assetsInlineLimit: 200_000,
  },
  server: {
    port: 3000,
  },
});
