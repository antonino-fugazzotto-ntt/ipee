import { expect, type Page, type TestInfo } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CREDENZIALI_DEMO } from '../src/dati/credenzialiDemo'

/** Gli screenshot si salvano solo con `SCREENSHOT=1` (`npm run screenshot`): `npm run e2e` non tocca il repo. */
export const SALVA_SCREENSHOT = process.env.SCREENSHOT === '1'

const CARTELLA_SCREENSHOT = fileURLToPath(new URL('../docs/poc/screenshot/', import.meta.url))

/** Il Paziente demo che inizia il Percorso IPEE: Giulia Ferrante. */
export const GIULIA = CREDENZIALI_DEMO.find((c) => c.nome.startsWith('Giulia'))!

/** Aspetta che i dati siano caricati, i font pronti e le foto decodificate. */
export async function attendiPagina(page: Page) {
  await expect(page.locator('.area__attesa')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0))
}

/**
 * Salva `docs/poc/screenshot/<nome>-<desktop|mobile>.png`, se richiesto. Il nome del progetto
 * Playwright (desktop, mobile) è il suffisso, così i nomi sono stabili.
 */
export async function schermata(page: Page, info: TestInfo, nome: string, opzioni: { paginaIntera?: boolean } = {}) {
  await attendiPagina(page)
  if (!SALVA_SCREENSHOT) return
  mkdirSync(CARTELLA_SCREENSHOT, { recursive: true })
  await page.screenshot({
    path: `${CARTELLA_SCREENSHOT}${nome}-${info.project.name}.png`,
    fullPage: opzioni.paginaIntera ?? false,
    animations: 'disabled',
    // A pagina intera il pulsante fisso "Assistente" finirebbe a metà pagina, sopra il contenuto.
    style: opzioni.paginaIntera ? '.assistente-fisso { visibility: hidden !important; }' : undefined,
  })
}

/** Dalla pagina Accesso: compila il modulo con le credenziali demo di Giulia ed entra. */
export async function accediComeGiulia(page: Page) {
  await page.getByRole('button', { name: 'Compila il modulo con Giulia' }).click()
  await page.getByRole('button', { name: 'Entra' }).click()
  await expect(page).toHaveURL(/#\/area-riservata$/)
}
