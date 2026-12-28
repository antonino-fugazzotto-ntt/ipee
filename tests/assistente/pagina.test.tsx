import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { NUMERO_EMERGENZA, TELEFONO_AMICO } from '../../src/config/emergenza'
import {
  NUMERO_EMERGENZA as emergenzaFunzione,
  TELEFONO_AMICO as amicoFunzione,
} from '../../supabase/functions/_shared/assistente/rispostaDiSicurezza.ts'
import { Conversazione } from '../../src/components/Conversazione'
import { PaginaAssistente } from '../../src/pages/area-riservata/PaginaAssistente'

const mocks = vi.hoisted(() => ({
  inviaMessaggio: vi.fn(),
  conversazioni: vi.fn(),
  messaggi: vi.fn(),
}))

// La pagina legge solo da `src/dati`: si sostituiscono le chiamate di rete.
vi.mock('../../src/dati', async (importOriginale) => {
  const originale = await importOriginale<typeof import('../../src/dati')>()
  return { ...originale, ...mocks }
})

function apri(percorso = '/area-riservata/assistente') {
  return render(
    <MemoryRouter initialEntries={[percorso]}>
      <PaginaAssistente />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mocks.inviaMessaggio.mockReset()
  mocks.conversazioni.mockReset().mockResolvedValue([])
  mocks.messaggi.mockReset().mockResolvedValue([])
})

describe('Pagina Assistente', () => {
  it('i numeri da chiamare sono gli stessi della Edge Function', () => {
    expect(NUMERO_EMERGENZA).toBe(emergenzaFunzione)
    expect(TELEFONO_AMICO).toEqual(amicoFunzione)
  })

  it('mostra la nota fissa, le domande suggerite e nessun messaggio all\'inizio', async () => {
    apri()
    expect(await screen.findByText("L'Assistente non sostituisce il tuo Operatore")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Qual è la mia prossima Sessione?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'In che Fase sono?' })).toBeInTheDocument()
  })

  it('invia la domanda, mostra l\'indicatore di scrittura e poi la risposta', async () => {
    let risolvi: (v: unknown) => void = () => {}
    mocks.inviaMessaggio.mockReturnValue(new Promise((r) => (risolvi = r)))
    const utente = userEvent.setup()
    apri()

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'In che Fase sono?')
    await utente.click(screen.getByRole('button', { name: 'Invia' }))

    expect(screen.getByRole('status')).toHaveTextContent("L'Assistente sta scrivendo")
    expect(screen.getByText('In che Fase sono?', { selector: '.assistente-messaggio__testo' })).toBeInTheDocument()
    expect(mocks.inviaMessaggio).toHaveBeenCalledWith({ testo: 'In che Fase sono?', conversazioneId: null, esercizioId: null })

    risolvi({ risposta: "Sei nell'Accoglienza.", rispostaDiSicurezza: false, conversazioneId: 'c1', nonDisponibile: false })
    expect(await screen.findByText("Sei nell'Accoglienza.")).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it("passa l'Esercizio indicato nell'indirizzo", async () => {
    mocks.inviaMessaggio.mockResolvedValue({ risposta: 'Ok', rispostaDiSicurezza: false, conversazioneId: 'c1', nonDisponibile: false })
    const utente = userEvent.setup()
    apri('/area-riservata/assistente?esercizio=es-1')

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Come si fa?')
    await utente.keyboard('{Enter}')

    await waitFor(() =>
      expect(mocks.inviaMessaggio).toHaveBeenCalledWith({ testo: 'Come si fa?', conversazioneId: null, esercizioId: 'es-1' }),
    )
  })

  it('rende in modo distinto la Risposta di sicurezza', async () => {
    mocks.inviaMessaggio.mockResolvedValue({
      risposta: 'Chiama il 112.',
      rispostaDiSicurezza: true,
      conversazioneId: 'c1',
      nonDisponibile: false,
    })
    const utente = userEvent.setup()
    apri()

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Non sto bene')
    await utente.click(screen.getByRole('button', { name: 'Invia' }))

    const messaggio = (await screen.findByText('Chiama il 112.')).closest('article')
    expect(messaggio).toHaveClass('assistente-messaggio--sicurezza')
    expect(messaggio).toHaveTextContent('Risposta di sicurezza')
    expect(screen.getByRole('link', { name: 'Chiama il 112' })).toHaveAttribute('href', 'tel:112')
    expect(screen.getByRole('link', { name: 'Chiama Telefono Amico Italia' })).toHaveAttribute('href', 'tel:0223272327')
    expect(screen.getByRole('link', { name: '+39 06 5550 0142' })).toHaveAttribute('href', 'tel:+390655500142')
  })

  it('con l\'Assistente non disponibile mostra il messaggio cortese e rimette il testo nel campo', async () => {
    mocks.inviaMessaggio.mockResolvedValue({
      risposta: 'In questo momento non riesco a risponderti. Riprova tra qualche minuto.',
      rispostaDiSicurezza: false,
      conversazioneId: null,
      nonDisponibile: true,
    })
    const utente = userEvent.setup()
    apri()

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Ciao')
    await utente.click(screen.getByRole('button', { name: 'Invia' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Riprova tra qualche minuto')
    expect(screen.getByLabelText("Scrivi un messaggio all'Assistente")).toHaveValue('Ciao')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('con un errore di rete mostra un messaggio cortese, senza dettagli tecnici', async () => {
    mocks.inviaMessaggio.mockRejectedValue(new Error('FunctionsFetchError: Failed to fetch'))
    const utente = userEvent.setup()
    apri()

    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Ciao')
    await utente.click(screen.getByRole('button', { name: 'Invia' }))

    const avviso = await screen.findByRole('alert')
    expect(avviso).toHaveTextContent('Riprova tra qualche minuto')
    expect(avviso).not.toHaveTextContent(/Failed to fetch|Functions/)
  })

  it('riapre una Conversazione precedente con i suoi messaggi', async () => {
    mocks.conversazioni.mockResolvedValue([{ id: 'c9', titolo: 'La mia prossima Sessione', creataIl: '2026-11-30T10:00:00Z' }])
    mocks.messaggi.mockResolvedValue([
      { id: 'm1', ruolo: 'paziente', testo: 'Quando è la Sessione?', rispostaDiSicurezza: false, creatoIl: '2026-11-30T10:00:00Z' },
      { id: 'm2', ruolo: 'assistente', testo: 'Giovedì alle 10.', rispostaDiSicurezza: false, creatoIl: '2026-11-30T10:00:01Z' },
    ])
    const utente = userEvent.setup()
    apri()

    await utente.click(await screen.findByRole('button', { name: /La mia prossima Sessione/ }))

    expect(await screen.findByText('Giovedì alle 10.')).toBeInTheDocument()
    expect(mocks.messaggi).toHaveBeenCalledWith('c9')
  })

  it('se i messaggi non si caricano offre di riprovare', async () => {
    mocks.messaggi.mockRejectedValueOnce(new Error('rete')).mockResolvedValue([
      { id: 'm1', ruolo: 'assistente', testo: 'Eccomi di nuovo', rispostaDiSicurezza: false, creatoIl: '2026-12-01T10:00:00Z' },
    ])
    const utente = userEvent.setup()
    apri('/area-riservata/assistente?conversazione=c1')
    expect(await screen.findByRole('alert')).toHaveTextContent('Non riesco a caricare i messaggi')
    await utente.click(screen.getByRole('button', { name: 'Riprova' }))
    expect(await screen.findByText('Eccomi di nuovo')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it("con una Conversazione che non esiste lo dice, e scrivendo ne inizia una nuova", async () => {
    mocks.inviaMessaggio.mockResolvedValue({ risposta: 'Ciao', rispostaDiSicurezza: false, conversazioneId: 'c9', nonDisponibile: false })
    const utente = userEvent.setup()
    apri('/area-riservata/assistente?conversazione=sparita')
    expect(await screen.findByText(/Non troviamo questa Conversazione/)).toBeInTheDocument()
    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Prova{Enter}')
    expect(await screen.findByText('Ciao')).toBeInTheDocument()
    expect(mocks.inviaMessaggio).toHaveBeenCalledWith(expect.objectContaining({ conversazioneId: null }))
  })

  it('una risposta in ritardo non finisce nella Conversazione aperta nel frattempo', async () => {
    let risolvi: (v: unknown) => void = () => {}
    mocks.inviaMessaggio.mockReturnValue(new Promise((r) => (risolvi = r)))
    const messaggio = (testo: string) => [{ id: testo, ruolo: 'assistente', testo, rispostaDiSicurezza: false, creatoIl: '2026-12-01T10:00:00Z' }]
    mocks.messaggi.mockImplementation(async (id: string) => messaggio(`Storico ${id}`))
    const utente = userEvent.setup()
    const vista = render(<Conversazione conversazioneId="c1" />)
    await screen.findByText('Storico c1')
    await utente.type(screen.getByLabelText("Scrivi un messaggio all'Assistente"), 'Domanda per c1{Enter}')
    vista.rerender(<Conversazione conversazioneId="c2" />)
    await screen.findByText('Storico c2')
    await act(async () => risolvi({ risposta: 'Risposta per c1', rispostaDiSicurezza: false, conversazioneId: 'c1', nonDisponibile: false }))
    expect(screen.queryByText('Risposta per c1')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('se l\'invio fallisce non cancella ciò che si è scritto nel frattempo', async () => {
    let rifiuta: (e: Error) => void = () => {}
    mocks.inviaMessaggio.mockReturnValue(new Promise((_, r) => (rifiuta = r)))
    const utente = userEvent.setup()
    apri()
    const campo = screen.getByLabelText("Scrivi un messaggio all'Assistente")
    await utente.type(campo, 'Prima{Enter}')
    await utente.type(campo, 'Seconda')
    await act(async () => rifiuta(new Error('rete')))
    expect(campo).toHaveValue('Prima\nSeconda')
  })
})
