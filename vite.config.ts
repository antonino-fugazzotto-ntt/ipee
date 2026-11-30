/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Il sito vive su https://antonino-fugazzotto-ntt.github.io/ipee/
export default defineConfig({
  base: '/ipee/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    // Richiedono la rete e lo schema già applicato: `npm run test:rls`.
    exclude: ['**/node_modules/**', 'tests/integrazione/**'],
    css: false,
  },
})
