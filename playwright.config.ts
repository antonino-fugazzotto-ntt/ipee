import { defineConfig } from '@playwright/test'

/**
 * Percorso end-to-end sul sito compilato (`vite build` + `vite preview`).
 *
 * Non scarica browser: usa quello già installato nel sistema. Di default Microsoft Edge
 * (Windows); per un altro canale: `PLAYWRIGHT_CHANNEL=chrome npm run e2e`.
 */
const PORTA = 4173
const canale = process.env.PLAYWRIGHT_CHANNEL || 'msedge'

export default defineConfig({
  testDir: './e2e',
  // Un solo percorso alla volta: i due progetti accedono con lo stesso Paziente demo.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORTA}/ipee/`,
    channel: canale,
    locale: 'it-IT',
    timezoneId: 'Europe/Rome',
    // Con movimento ridotto il sito non nasconde le sezioni in attesa dell'animazione
    // d'ingresso: gli screenshot a pagina intera le mostrano tutte.
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORTA} --strictPort`,
    url: `http://localhost:${PORTA}/ipee/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
