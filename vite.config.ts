import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.PORT) || 3333;

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port,
      open: false,
    },
    preview: {
      port,
    },
  };
});
