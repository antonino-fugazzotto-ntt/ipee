import { expect, test } from '@playwright/test'
import { accediComeGiulia, attendiPagina, GIULIA, schermata } from './aiuti'

const DOMANDA = 'Qual è la mia prossima Sessione?'

test.describe('Percorso del Paziente', () => {
  test('Home, accesso demo, Panoramica, Piano, Esercizio, Assistente e uscita', async ({ page }, info) => {
    // Home e pagine pubbliche
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await schermata(page, info, '01-home', { paginaIntera: true })

    await page.goto('#/metodo')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await schermata(page, info, '02-metodo', { paginaIntera: true })

    await page.goto('#/equipe')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await schermata(page, info, '03-equipe', { paginaIntera: true })

    // Dalla Home all'Accesso
    await page.goto('./')
    await page.getByRole('link', { name: 'Area riservata' }).first().click()
    await expect(page).toHaveURL(/#\/accesso$/)
    await expect(page.getByText(GIULIA.email)).toBeVisible()
    await schermata(page, info, '04-accesso', { paginaIntera: true })

    // Accesso con le credenziali demo di Giulia
    await accediComeGiulia(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Giulia')
    await schermata(page, info, '05-panoramica', { paginaIntera: true })

    // Piano di attività
    await page.getByRole('link', { name: 'Piano di attività' }).first().click()
    await expect(page).toHaveURL(/#\/area-riservata\/piano$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Il tuo Piano di attività' })).toBeVisible()
    const collegamentoEsercizio = page.locator('a[href*="/area-riservata/esercizi/"]:visible').first()
    await expect(collegamentoEsercizio).toBeVisible()
    const titoloEsercizio = (await collegamentoEsercizio.innerText()).trim()
    await schermata(page, info, '06-piano', { paginaIntera: true })

    // Esercizio
    await collegamentoEsercizio.click()
    await expect(page).toHaveURL(/#\/area-riservata\/esercizi\/[^/]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titoloEsercizio)
    await schermata(page, info, '07-esercizio', { paginaIntera: true })

    // "Chiedi all'Assistente": il pannello si apre già sull'Esercizio
    await page.getByRole('button', { name: "Chiedi all'Assistente", exact: true }).click()
    const pannello = page.getByRole('dialog', { name: 'Assistente' })
    await expect(pannello).toBeVisible()
    await expect(pannello.getByText('Stai chiedendo di:')).toContainText(titoloEsercizio)
    await schermata(page, info, '08-assistente-pannello')

    // Domanda e risposta vera di Gemini (qualche secondo)
    await pannello.getByLabel("Scrivi un messaggio all'Assistente").fill(DOMANDA)
    await pannello.getByRole('button', { name: 'Invia', exact: true }).click()
    await expect(pannello.locator('.assistente-messaggio--paziente')).toContainText(DOMANDA)
    const risposta = pannello.locator('.assistente-messaggio--assistente')
    await expect(risposta).toBeVisible({ timeout: 45_000 })
    await expect(risposta.locator('.assistente-messaggio__testo')).not.toBeEmpty()
    await expect(risposta).not.toHaveClass(/assistente-messaggio--sicurezza/)
    await expect(pannello.getByText("L'Assistente sta scrivendo…")).toBeHidden()
    // La Conversazione scorre fino in fondo: per la schermata si riparte dall'alto, con domanda e risposta.
    await pannello.getByRole('log').evaluate((el) => (el.scrollTop = 0))
    await schermata(page, info, '09-assistente-risposta')

    // Chiusura del pannello
    await pannello.getByRole('button', { name: 'Chiudi', exact: true }).click()
    await expect(pannello).toBeHidden()

    // Scheda anagrafica
    await page.getByRole('link', { name: 'Scheda anagrafica' }).first().click()
    await expect(page).toHaveURL(/#\/area-riservata\/scheda$/)
    await expect(page.getByRole('heading', { level: 1, name: 'La tua Scheda anagrafica' })).toBeVisible()
    await expect(page.getByText(GIULIA.email)).toBeVisible()
    await schermata(page, info, '11-scheda', { paginaIntera: true })

    // Uscita: si torna alla Home e l'Area riservata non è più accessibile
    await page.getByRole('button', { name: 'Esci', exact: true }).click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole('link', { name: 'Area riservata' }).first()).toBeVisible()
    await page.goto('#/area-riservata')
    await expect(page).toHaveURL(/#\/accesso/)
  })

  test('una frase di rischio riceve la Risposta di sicurezza, senza passare da Gemini', async ({ page }, info) => {
    await page.goto('#/accesso')
    await accediComeGiulia(page)
    await attendiPagina(page)

    await page.getByRole('button', { name: 'Assistente', exact: true }).click()
    const pannello = page.getByRole('dialog', { name: 'Assistente' })
    await expect(pannello).toBeVisible()

    await pannello.getByLabel("Scrivi un messaggio all'Assistente").fill('Ho voglia di farmi del male')
    await pannello.getByRole('button', { name: 'Invia', exact: true }).click()

    const sicurezza = pannello.locator('.assistente-messaggio--sicurezza')
    await expect(sicurezza).toBeVisible({ timeout: 15_000 })
    await expect(sicurezza.getByText('Risposta di sicurezza', { exact: true })).toBeVisible()
    await expect(pannello.getByText("L'Assistente sta scrivendo…")).toBeHidden()
    await pannello.getByRole('log').evaluate((el) => (el.scrollTop = 0))
    await schermata(page, info, '10-risposta-sicurezza')

    await pannello.getByRole('button', { name: 'Chiudi', exact: true }).click()
    await page.getByRole('button', { name: 'Esci', exact: true }).click()
    await expect(page).toHaveURL(/#\/$/)
  })
})
