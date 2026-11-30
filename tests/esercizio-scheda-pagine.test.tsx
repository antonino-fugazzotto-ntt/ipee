import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { PaginaEsercizio } from '../src/pages/area-riservata/PaginaEsercizio'
import { Scheda } from '../src/pages/area-riservata/Scheda'
import { ISTITUTO } from '../src/config/istituto'
import type { DettaglioEsercizio } from '../src/dati/esercizio'
import type { SchedaAnagrafica } from '../src/dati/schedaAnagrafica'

const mocks = vi.hoisted(() => ({
  esercizio: vi.fn(),
  schedaAnagrafica: vi.fn(),
}))

// Le pagine leggono solo da `src/dati`: si sostituiscono le letture di rete e si tengono le funzioni pure vere.
vi.mock('../src/dati', async (importOriginale) => {
  const originale = await importOriginale<typeof import('../src/dati')>()
  return { ...originale, ...mocks }
})

const GIORNO = 24 * 60 * 60 * 1000

function giornoIso(scostamento: number): string {
  const d = new Date(Date.now() + scostamento * GIORNO)
  const mese = String(d.getMonth() + 1).padStart(2, '0')
  return `${d.getFullYear()}-${mese}-${String(d.getDate()).padStart(2, '0')}`
}

function dettaglio(extra: Partial<DettaglioEsercizio> = {}): DettaglioEsercizio {
  return {
    esercizio: {
      id: 'e1',
      faseId: 'f1',
      sessioneId: 's1',
      titolo: 'Una linea al giorno',
      obiettivo: 'Abituarsi a tracciare una linea senza giudicarla.',
      materiali: 'Un quaderno e una matita morbida',
      durataMinuti: 15,
      istruzioni: ['Siediti comodo', 'Traccia una linea', 'Guardala per un minuto', 'Chiudi il quaderno'],
      tecnica: { id: 'arte', nome: 'Arte e disegno' },
      assegnatoIl: giornoIso(-2),
      scadenza: giornoIso(4),
    },
    fase: { id: 'f1', ordine: 1, nome: 'Accoglienza' },
    sessione: { id: 's1', titolo: 'Colloquio di accoglienza', inizio: new Date().toISOString() },
    ...extra,
  }
}

function apri(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/area-riservata/esercizi/${id}`]}>
      <Routes>
        <Route path="/area-riservata/esercizi/:id" element={<PaginaEsercizio />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('pagina Esercizio', () => {
  it('mostra titolo, Tecnica, Fase, stato, obiettivo, materiali, durata e scadenza', async () => {
    mocks.esercizio.mockResolvedValue(dettaglio())
    apri('e1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Una linea al giorno' })).toBeInTheDocument()
    expect(mocks.esercizio).toHaveBeenCalledWith('e1')

    const fianco = screen.getByRole('complementary', { name: /dettagli dell'esercizio/i })
    expect(within(fianco).getByText('Arte e disegno')).toBeInTheDocument()
    expect(within(fianco).getByText('Fase 1 · Accoglienza')).toBeInTheDocument()
    expect(within(fianco).getByText('15 minuti')).toBeInTheDocument()
    expect(within(fianco).getByText(/fra 4 giorni/)).toBeInTheDocument()

    expect(screen.getByText('Da svolgere ora')).toBeInTheDocument()
    expect(screen.getByText('Abituarsi a tracciare una linea senza giudicarla.')).toBeInTheDocument()
    expect(screen.getByText('Un quaderno e una matita morbida')).toBeInTheDocument()
  })

  it('mostra i passi come elenco numerato, nell\'ordine', async () => {
    mocks.esercizio.mockResolvedValue(dettaglio())
    apri('e1')
    const sezione = await screen.findByRole('region', { name: /passo dopo passo/i })
    const voci = within(sezione).getAllByRole('listitem')
    expect(voci.map((v) => v.textContent)).toEqual([
      'Siediti comodo',
      'Traccia una linea',
      'Guardala per un minuto',
      'Chiudi il quaderno',
    ])
    expect(sezione.querySelector('ol')).not.toBeNull()
  })

  it('mostra la Sessione collegata con un link al Piano', async () => {
    mocks.esercizio.mockResolvedValue(dettaglio())
    apri('e1')
    const sessione = await screen.findByRole('region', { name: /nasce dalla sessione/i })
    expect(within(sessione).getByText('Colloquio di accoglienza')).toBeInTheDocument()
    expect(within(sessione).getByRole('link', { name: /piano di attività/i })).toHaveAttribute(
      'href',
      '/area-riservata/piano',
    )
  })

  it('senza Sessione collegata non mostra quel blocco', async () => {
    mocks.esercizio.mockResolvedValue(dettaglio({ sessione: null }))
    apri('e1')
    await screen.findByRole('heading', { level: 1, name: 'Una linea al giorno' })
    expect(screen.queryByText(/nasce dalla sessione/i)).not.toBeInTheDocument()
  })

  it('indica gli stati terminato e da iniziare', async () => {
    const base = dettaglio()
    mocks.esercizio.mockResolvedValue({
      ...base,
      esercizio: { ...base.esercizio, assegnatoIl: giornoIso(-9), scadenza: giornoIso(-3) },
    })
    apri('e1')
    expect(await screen.findByText('Terminato')).toBeInTheDocument()
    expect(screen.queryByText(/fra \d+ giorni/)).not.toBeInTheDocument()
  })

  it('se l\'Esercizio non è del Paziente mostra "non trovato", non un errore tecnico', async () => {
    mocks.esercizio.mockResolvedValue(null)
    apri('f0000000-0000-4000-8000-000000000201')
    expect(await screen.findByRole('heading', { level: 1, name: /non troviamo questo esercizio/i })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /vai al piano di attività/i })).toHaveAttribute(
      'href',
      '/area-riservata/piano',
    )
  })

  it('con un errore di lettura permette di riprovare', async () => {
    mocks.esercizio.mockRejectedValueOnce(new Error('rete'))
    mocks.esercizio.mockResolvedValue(dettaglio())
    apri('e1')
    expect(await screen.findByRole('alert')).toHaveTextContent(/non siamo riusciti/i)
    await userEvent.click(screen.getByRole('button', { name: /riprova/i }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Una linea al giorno' })).toBeInTheDocument()
  })

  it('offre "Chiedi all\'Assistente" nella colonna dei dettagli', async () => {
    mocks.esercizio.mockResolvedValue(dettaglio())
    apri('e1')
    await screen.findByRole('heading', { level: 1, name: 'Una linea al giorno' })
    const fianco = screen.getByRole('complementary', { name: "Dettagli dell'Esercizio" })
    expect(within(fianco).getByRole('button', { name: "Chiedi all'Assistente" })).toBeInTheDocument()
  })
})

const SCHEDA: SchedaAnagrafica = {
  paziente: {
    id: 'p1',
    nome: 'Giulia',
    cognome: 'Ferrante',
    dataNascita: '1996-03-14',
    email: 'giulia.demo@istitutoaurora.example',
    telefono: '+39 333 000 0001',
    citta: 'Roma',
  },
  dataInizioPercorso: '2026-11-20',
  operatore: { id: 'elena-rinaldi', nome: 'Elena Rinaldi', ruolo: 'Psicologa' },
}

describe('pagina Scheda anagrafica', () => {
  it('mostra i dati del Paziente, l\'inizio del Percorso e l\'Operatore di riferimento', async () => {
    mocks.schedaAnagrafica.mockResolvedValue(SCHEDA)
    render(<Scheda />)
    expect(await screen.findByText('Ferrante')).toBeInTheDocument()
    expect(screen.getByText('Giulia')).toBeInTheDocument()
    expect(screen.getByText('14 marzo 1996')).toBeInTheDocument()
    expect(screen.getByText('Roma')).toBeInTheDocument()
    expect(screen.getByText('giulia.demo@istitutoaurora.example')).toBeInTheDocument()
    expect(screen.getByText('+39 333 000 0001')).toBeInTheDocument()
    expect(screen.getByText('20 novembre 2026')).toBeInTheDocument()
    expect(screen.getByText('Elena Rinaldi')).toBeInTheDocument()
    expect(screen.getByText('Psicologa')).toBeInTheDocument()
  })

  it('è in sola lettura: nessun campo da modificare, nessun pulsante di salvataggio', async () => {
    mocks.schedaAnagrafica.mockResolvedValue(SCHEDA)
    render(<Scheda />)
    await screen.findByText('Ferrante')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('ha la nota sulle modifiche con i contatti dell\'Istituto', async () => {
    mocks.schedaAnagrafica.mockResolvedValue(SCHEDA)
    render(<Scheda />)
    const nota = await screen.findByRole('complementary')
    expect(
      within(nota).getByText("Per correggere i tuoi dati rivolgiti alla segreteria dell'Istituto."),
    ).toBeInTheDocument()
    expect(within(nota).getByRole('link', { name: ISTITUTO.contatti.email })).toHaveAttribute(
      'href',
      `mailto:${ISTITUTO.contatti.email}`,
    )
    expect(within(nota).getByRole('link', { name: ISTITUTO.contatti.telefono })).toHaveAttribute(
      'href',
      expect.stringMatching(/^tel:\+?\d+$/),
    )
  })

  it('senza Operatore di riferimento né Percorso lo dice con chiarezza', async () => {
    mocks.schedaAnagrafica.mockResolvedValue({ ...SCHEDA, dataInizioPercorso: null, operatore: null })
    render(<Scheda />)
    expect(await screen.findByText('Non ancora assegnato')).toBeInTheDocument()
    expect(screen.getByText('Non ancora fissato')).toBeInTheDocument()
  })

  it('senza Scheda collegata dà un messaggio chiaro, con la nota', async () => {
    mocks.schedaAnagrafica.mockResolvedValue(null)
    render(<Scheda />)
    expect(await screen.findByText(/non troviamo una scheda anagrafica/i)).toBeInTheDocument()
    expect(screen.getByText(/rivolgiti alla segreteria/i)).toBeInTheDocument()
  })

  it('con un errore di lettura permette di riprovare', async () => {
    mocks.schedaAnagrafica.mockRejectedValueOnce(new Error('rete'))
    render(<Scheda />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/non siamo riusciti/i)
    expect(screen.getByRole('button', { name: /riprova/i })).toBeInTheDocument()
  })
})
