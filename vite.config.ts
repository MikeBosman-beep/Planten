import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Laad de omgevingsvariabelen (zoals je API sleutel)
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react()],
    define: {
      // Dit zorgt ervoor dat de code 'process.env.API_KEY' begrijpt tijdens het bouwen
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    }
  }
})