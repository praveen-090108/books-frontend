import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const frontendPort = Number(process.env.FRONTEND_PORT || 5173);
const backendTarget = process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:8080';

export default defineConfig({
  plugins: [react()],
  // React and React DOM publish CommonJS compatibility entry points. They must
  // be pre-bundled in development so browser ESM imports receive the expected
  // default exports (especially react-dom/client).
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react-router-dom'],
  },
  server: {
    host: '127.0.0.1',
    port: frontendPort,
    strictPort: true,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/branding-assets': {
        target: backendTarget,
        changeOrigin: true,
      },
    },
  },
});
