import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AssistenteLaterale, ContestoAssistente } from '../../src/components/AssistenteLaterale'
import { PaginaEsercizio } from '../../src/pages/area-riservata/PaginaEsercizio'
import type { DettaglioEsercizio } from '../../src/dati/esercizio'

const mocks = vi.hoisted(() => ({
  inviaMessaggio: vi.fn(),
  conversazioni: vi.fn(),
  messaggi: vi.fn(),
  esercizio: vi.fn(),
}))

vi.mock('../../src/dati', async (importOriginale) => {
  const originale = await importOriginale<typeof import('../../src/dati')>()
  return { ...originale, ...mocks }
})

const NOTA = "L'Assistente non sostituisce il tuo Operatore"

function dettaglio(): DettaglioEsercizio {
  return {
    esercizio: {
      id: 'e1',
      faseId: 'f1',
      sessioneId: null,
      titolo: 'Una linea al giorno',
      obiettivo: 'Abituarsi a tracciare una linea.',
      materiali: 'Un quaderno',
      durataMinuti: 15,
      istruzioni: ['Siediti comodo'],
      tecnica: { id: 'arte', nome: 'Arte e disegno' },
      assegnatoIl: '2026-11-28',
      scadenza: '2026-12-05',
    },
    fase: { id: 'f1', ordine: 1, nome: 'Accoglienza' },
    sessione: null,
  }
}

function apri(percorso = '/area-riservata') {
  return render(
    <MemoryRouter initialEntries={[percorso]}>
      <AssistenteLaterale>
        <Routes>
          <Route path="/area-riservata" element={<p>Panoramica</p>} />
          <Route path="/area-riservata/esercizi/:id" element={<PaginaEsercizio />} />
          <Route path="/area-riservata/assistente" element={<p>Assistente a schermo intero</p>} />
        </Routes>
      </AssistenteLaterale>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mocks.inviaMessaggio.mockReset().mockResolvedValue({ risposta: 'Ok', rispostaDiSicurezza: false, conversazioneId: 'c1', nonDisponibile: false })
  mocks.conversazioni.mockReset().mockResolvedValue([])
  mocks.messaggi.mockReset().mockResolvedValue([])
  mocks.esercizio.mockReset().mockResolvedValue(dettaglio())
})

describe('pulsante fisso e pannello laterale', () => {
  it('il pulsante apre il pannello con nota, domande suggerite e campo di testo, e Esc lo chiude', async () => {
    const utente = userEvent.setup()
    apri()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await utente.click(screen.getByRole('button', { name: 'Assistente' }))

    const pannello = screen.getByRole('dialog', { name: 'Assistente' })
    expect(pannello).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText(NOTA)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Qual è la mia prossima Sessione?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'In che Fase sono?' })).toBeInTheDocument()
    // Il cursore è già nel campo di testo.
    expect(screen.getByLabelText("Scrivi un messaggio all'Assistente")).toHaveFocus()

    await utente.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // Il fuoco torna al pulsante fisso.
    expect(screen.getByRole('button', { name: 'Assistente' })).toHaveFocus()
  })

  it('il pulsante "Chiudi" chiude il pannello', async () => {
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    await utente.click(screen.getByRole('button', { name: 'Chiudi' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Tab resta dentro il pannello', async () => {
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    const pannello = screen.getByRole('dialog')
    for (let i = 0; i < 12; i++) {
      await utente.tab()
      expect(pannello).toContainElement(document.activeElement as HTMLElement)
    }
  })

  it("nella pagina Assistente a schermo intero il pulsante fisso non c'è", () => {
    apri('/area-riservata/assistente')
    expect(screen.getByText('Assistente a schermo intero')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Assistente' })).not.toBeInTheDocument()
  })

  it('chiudendo il pannello la Conversazione resta: riaprendolo si riparte da dove si era', async () => {
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Ciao')
    await utente.keyboard('{Enter}')
    expect(await screen.findByText('Ok')).toBeInTheDocument()

    await utente.keyboard('{Escape}')
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    expect(screen.getByText('Ok')).toBeVisible()
  })

  it('"Nuova conversazione" svuota la Conversazione e la prossima domanda ne crea una nuova', async () => {
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    await utente.click(screen.getByRole('button', { name: 'In che Fase sono?' }))
    expect(await screen.findByText('Ok')).toBeInTheDocument()
    expect(mocks.inviaMessaggio).toHaveBeenLastCalledWith({ testo: 'In che Fase sono?', conversazioneId: null, esercizioId: null })

    await utente.click(screen.getByRole('button', { name: 'Nuova conversazione' }))
    expect(screen.queryByText('Ok')).not.toBeInTheDocument()
    await utente.click(screen.getByRole('button', { name: 'In che Fase sono?' }))
    await waitFor(() => expect(mocks.inviaMessaggio).toHaveBeenCalledTimes(2))
    expect(mocks.inviaMessaggio).toHaveBeenLastCalledWith({ testo: 'In che Fase sono?', conversazioneId: null, esercizioId: null })
  })

  it('elenca le Conversazioni precedenti e riapre quella scelta', async () => {
    mocks.conversazioni.mockResolvedValue([{ id: 'c9', titolo: 'La mia prossima Sessione', creataIl: '2026-11-30T10:00:00Z' }])
    mocks.messaggi.mockResolvedValue([
      { id: 'm1', ruolo: 'paziente', testo: 'Quando è la Sessione?', rispostaDiSicurezza: false, creatoIl: '2026-11-30T10:00:00Z' },
      { id: 'm2', ruolo: 'assistente', testo: 'Giovedì alle 10.', rispostaDiSicurezza: false, creatoIl: '2026-11-30T10:00:01Z' },
    ])
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    await utente.click(screen.getByRole('button', { name: 'Conversazioni precedenti' }))

    await utente.click(await screen.findByRole('button', { name: /La mia prossima Sessione/ }))

    expect(await screen.findByText('Giovedì alle 10.')).toBeVisible()
    expect(mocks.messaggi).toHaveBeenCalledWith('c9')
    expect(screen.getByText(NOTA)).toBeVisible()
  })

  it('rende in modo distinto la Risposta di sicurezza anche nel pannello', async () => {
    mocks.inviaMessaggio.mockResolvedValue({ risposta: 'Chiama il 112.', rispostaDiSicurezza: true, conversazioneId: 'c1', nonDisponibile: false })
    const utente = userEvent.setup()
    apri()
    await utente.click(screen.getByRole('button', { name: 'Assistente' }))
    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Non sto bene')
    await utente.keyboard('{Enter}')
    const messaggio = (await screen.findByText('Chiama il 112.')).closest('article')
    expect(messaggio).toHaveClass('assistente-messaggio--sicurezza')
  })
})

describe("\"Chiedi all'Assistente\" dalla pagina Esercizio", () => {
  it("chiede al pannello di aprirsi sull'Esercizio", async () => {
    const apriPannello = vi.fn()
    const utente = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/area-riservata/esercizi/e1']}>
        <ContestoAssistente.Provider value={{ apri: apriPannello }}>
          <Routes>
            <Route path="/area-riservata/esercizi/:id" element={<PaginaEsercizio />} />
          </Routes>
        </ContestoAssistente.Provider>
      </MemoryRouter>,
    )
    await utente.click(await screen.findByRole('button', { name: "Chiedi all'Assistente" }))
    expect(apriPannello).toHaveBeenCalledWith({ esercizio: { id: 'e1', titolo: 'Una linea al giorno' } })
  })

  it("apre il pannello con il segno dell'Esercizio e lo passa all'Assistente a ogni messaggio", async () => {
    const utente = userEvent.setup()
    apri('/area-riservata/esercizi/e1')

    await utente.click(await screen.findByRole('button', { name: "Chiedi all'Assistente" }))

    expect(screen.getByRole('dialog')).toHaveTextContent('Stai chiedendo di: Una linea al giorno')
    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Come si fa?')
    await utente.keyboard('{Enter}')
    await waitFor(() =>
      expect(mocks.inviaMessaggio).toHaveBeenCalledWith({ testo: 'Come si fa?', conversazioneId: null, esercizioId: 'e1' }),
    )
  })

  it("\"Togli\" rimuove il segno e l'Esercizio non viene più passato", async () => {
    const utente = userEvent.setup()
    apri('/area-riservata/esercizi/e1')
    await utente.click(await screen.findByRole('button', { name: "Chiedi all'Assistente" }))
    await utente.click(screen.getByRole('button', { name: 'Togli' }))
    expect(screen.queryByText(/Stai chiedendo di/)).not.toBeInTheDocument()

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Ciao')
    await utente.keyboard('{Enter}')
    await waitFor(() =>
      expect(mocks.inviaMessaggio).toHaveBeenCalledWith({ testo: 'Ciao', conversazioneId: null, esercizioId: null }),
    )
  })

  it("\"Apri a schermo intero\" porta alla pagina con l'Esercizio nell'indirizzo", async () => {
    const utente = userEvent.setup()
    apri('/area-riservata/esercizi/e1')
    await utente.click(await screen.findByRole('button', { name: "Chiedi all'Assistente" }))
    expect(screen.getByRole('link', { name: 'Apri a schermo intero' })).toHaveAttribute(
      'href',
      '/area-riservata/assistente?esercizio=e1',
    )
  })
})
