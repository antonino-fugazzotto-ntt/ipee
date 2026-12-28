import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { routes } from '../src/router'
import { annunciaFineSessione } from '../src/dati/fineSessione'

const mocks = vi.hoisted(() => ({
  sessioneCorrente: vi.fn(),
  onCambioSessione: vi.fn(),
  esci: vi.fn(),
  pazienteCorrente: vi.fn(),
  percorsoCorrente: vi.fn(),
  pianoDiAttivita: vi.fn(),
  schedaAnagrafica: vi.fn(),
  conversazioni: vi.fn(),
  messaggi: vi.fn(),
}))

// Si sostituisce solo ciò che tocca la rete: l'annuncio della fine sessione resta quello vero.
vi.mock('../src/dati', async (importOriginale) => {
  const originale = await importOriginale<typeof import('../src/dati')>()
  return { ...originale, ...mocks }
})

const SESSIONE = { userId: 'u1', email: 'giulia@example.test' }
let notificaSessione: (sessione: typeof SESSIONE | null) => void = () => {}

function vai(percorso: string) {
  const router = createMemoryRouter(routes, { initialEntries: [percorso] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(() => {
  mocks.sessioneCorrente.mockReset().mockResolvedValue(SESSIONE)
  mocks.onCambioSessione.mockReset().mockImplementation((ascolta) => {
    notificaSessione = ascolta
    return () => {}
  })
  // Come la vera `esci`: annuncia l'uscita voluta e poi la sessione cade.
  mocks.esci.mockReset().mockImplementation(async () => {
    annunciaFineSessione('uscita')
    notificaSessione(null)
  })
  // Le pagine non arrivano mai a leggere: basta che non lancino.
  for (const lettura of [mocks.pazienteCorrente, mocks.percorsoCorrente, mocks.pianoDiAttivita, mocks.schedaAnagrafica]) {
    lettura.mockReset().mockReturnValue(new Promise(() => {}))
  }
  mocks.conversazioni.mockReset().mockResolvedValue([])
  mocks.messaggi.mockReset().mockResolvedValue([])
})

describe('uscita e sessione scaduta', () => {
  it("un indirizzo inesistente nell'Area riservata riporta alla Panoramica", async () => {
    vai('/area-riservata/inesistente')
    expect(await screen.findByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Vai alla Panoramica' })).toHaveAttribute('href', '/area-riservata')
    expect(screen.getByRole('link', { name: 'Piano di attività' })).toBeInTheDocument()
  })

  it('"Esci" porta alla Home, non al login', async () => {
    const utente = userEvent.setup()
    const router = vai('/area-riservata/piano')

    await utente.click(await screen.findByRole('button', { name: 'Esci' }))

    expect(mocks.esci).toHaveBeenCalledTimes(1)
    await screen.findByRole('heading', { level: 1 })
    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByText(/credenziali demo/i)).not.toBeInTheDocument()
  })

  it("dopo \"Esci\", rientrare nell'Area riservata senza accesso porta al login", async () => {
    const utente = userEvent.setup()
    const router = vai('/area-riservata')
    await utente.click(await screen.findByRole('button', { name: 'Esci' }))
    await screen.findByRole('heading', { level: 1 })
    expect(router.state.location.pathname).toBe('/')

    await act(() => router.navigate('/area-riservata/piano'))

    expect(await screen.findByText(/credenziali demo/i)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/accesso')
    expect(screen.queryByText('La sessione è scaduta, accedi di nuovo')).not.toBeInTheDocument()
  })

  it('se la sessione è scaduta torna al login con il messaggio, senza errori generici', async () => {
    const router = vai('/area-riservata/assistente')
    await screen.findByRole('button', { name: 'Esci' })

    // Quello che fa il livello dati quando l'Assistente risponde 401: annuncia, poi la sessione cade.
    await act(async () => {
      annunciaFineSessione('scaduta')
      notificaSessione(null)
    })

    expect(await screen.findByText('La sessione è scaduta, accedi di nuovo')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/accesso')
    expect(screen.queryByText(/non riesco a raggiungere/i)).not.toBeInTheDocument()
  })

  it('una sessione che sparisce senza annuncio (revocata altrove) vale come scaduta', async () => {
    const router = vai('/area-riservata/piano')
    await screen.findByRole('button', { name: 'Esci' })

    await act(async () => notificaSessione(null))

    expect(await screen.findByText('La sessione è scaduta, accedi di nuovo')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/accesso')
  })

  it("se all'avvio la sessione salvata è rifiutata, il login mostra il messaggio", async () => {
    mocks.sessioneCorrente.mockImplementation(async () => {
      annunciaFineSessione('scaduta')
      return null
    })
    const router = vai('/area-riservata/piano')

    expect(await screen.findByText('La sessione è scaduta, accedi di nuovo')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/accesso')
  })

  it('senza una sessione prima, il login non mostra il messaggio di scadenza', async () => {
    mocks.sessioneCorrente.mockResolvedValue(null)
    vai('/area-riservata/piano')

    expect(await screen.findByText(/credenziali demo/i)).toBeInTheDocument()
    expect(screen.queryByText('La sessione è scaduta, accedi di nuovo')).not.toBeInTheDocument()
  })
})
