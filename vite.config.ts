import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { murphyPlugin } from './server/murphyPlugin.ts';

export default defineConfig(({ mode }) => {
  // Read here, on the server. Without a VITE_ prefix, Vite never puts it in the browser bundle.
  const { GROQ_API_KEY } = loadEnv(mode, process.cwd(), 'GROQ_');
  return { plugins: [react(), murphyPlugin(GROQ_API_KEY)] };
});
