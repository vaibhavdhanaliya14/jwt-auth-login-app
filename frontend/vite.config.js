import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dev proxy forwards `/api` → Express so cookies stay same-site during local development.
 * Without this, port 5173 → 5000 POST may omit `SameSite=Lax` cookies in some setups.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
