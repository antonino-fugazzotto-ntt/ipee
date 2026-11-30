import { defineConfig } from 'vitest/config'

// Test d'integrazione contro il progetto Supabase reale: richiedono la rete e
// lo schema + seed già applicati. Si lanciano con `npm run test:rls`.
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/integrazione/**/*.test.ts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
