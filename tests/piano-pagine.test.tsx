import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Panoramica } from '../src/pages/area-riservata/Panoramica'
import { Piano } from '../src/pages/area-riservata/Piano'
import { ordinaVoci } from '../src/dati/piano'
import type { Esercizio, FasePiano, PianoDiAttivita, Sessione } from '../src/dati/tipi'

const mocks = vi.hoisted(() => ({
  pianoDiAttivita: vi.fn(),
  pazienteCorrente: vi.fn(),
  percorsoCorrente: vi.fn(),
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

function sessione(id: string, giorni: number, titolo: string, extra: Partial<Sessione> = {}): Sessione {
  // Mezzogiorno UTC: lo stesso giorno di calendario a Roma, in ogni stagione.
  const inizio = new Date(`${giornoIso(giorni)}T12:00:00Z`).toISOString()
  return {
    id,
    faseId: 'f1',
    inizio,
    durataMinuti: 60,
    luogo: 'Sala Musica',
    operatore: { id: 'chiara-sorrentino', nome: 'Chiara Sorrentino', ruolo: 'Operatrice espressiva' },
    tecnica: { id: 'musica', nome: 'Musica e ritmo' },
    modalita: 'individuale',
    titolo,
    descrizione: `Descrizione di ${titolo}`,
    ...extra,
  }
}

function esercizio(id: string, da: number, a: number, titolo: string, extra: Partial<Esercizio> = {}): Esercizio {
  return {
    id,
    faseId: 'f1',
    sessioneId: null,
    titolo,
    obiettivo: `Obiettivo di ${titolo}`,
    materiali: 'Carta',
    durataMinuti: 15,
    istruzioni: ['Primo passo'],
    tecnica: { id: 'arte', nome: 'Arte e disegno' },
    assegnatoIl: giornoIso(da),
    scadenza: giornoIso(a),
    ...extra,
  }
}

function fase(id: string, ordine: number, nome: string, da: number, a: number, sessioni: Sessione[], esercizi: Esercizio[]): FasePiano {
  return {
    id,
    ordine,
    nome,
    descrizione: `Descrizione di ${nome}`,
    dataInizio: giornoIso(da),
    dataFine: giornoIso(a),
    voci: ordinaVoci(sessioni, esercizi),
  }
}

const PIANO: PianoDiAttivita = {
  fasi: [
    fase(
      'f1',
      1,
      'Accoglienza',
      -10,
      10,
      [
        sessione('s1', -6, 'Colloquio di accoglienza', { modalita: 'individuale' }),
        sessione('s2', 3, 'Giochi di presenza', { modalita: 'gruppo', luogo: 'Palcoscenico' }),
      ],
      [
        esercizio('e1', -6, -1, 'Il quaderno dei tre pensieri', { sessioneId: 's1' }),
        esercizio('e2', -2, 4, 'Una linea al giorno'),
        esercizio('e3', 3, 9, 'Il gesto del mattino'),
      ],
    ),
    fase('f2', 2, 'Laboratori espressivi', 11, 60, [sessione('s3', 20, 'Macchie di colore', { modalita: 'gruppo' })], []),
  ],
}

function vedi(pagina: React.ReactElement) {
  return render(<MemoryRouter>{pagina}</MemoryRouter>)
}

beforeEach(() => {
  mocks.pianoDiAttivita.mockResolvedValue(PIANO)
  mocks.pazienteCorrente.mockResolvedValue({ id: 'p', nome: 'Giulia', cognome: 'Ferrante' })
  mocks.percorsoCorrente.mockResolvedValue({
    id: 'c1',
    dataInizio: giornoIso(-10),
    dataFine: giornoIso(100),
    fasi: [],
    faseAttuale: { id: 'f1', ordine: 1, nome: 'Accoglienza', descrizione: '', dataInizio: giornoIso(-10), dataFine: giornoIso(10) },
    avanzamento: { stato: 'in-corso', giornoCorrente: 11, giorniTotali: 111, percentuale: 10 },
  })
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('pagina Piano di attività', () => {
  it('raggruppa per Fase e segna la Fase attuale', async () => {
    vedi(<Piano />)
    const accoglienza = await screen.findByRole('region', { name: /accoglienza/i })
    expect(within(accoglienza).getByText('Fase attuale')).toBeInTheDocument()
    const laboratori = screen.getByRole('region', { name: /laboratori espressivi/i })
    expect(within(laboratori).queryByText('Fase attuale')).not.toBeInTheDocument()
    expect(within(laboratori).getByText('Macchie di colore')).toBeInTheDocument()
  })

  it('distingue Sessioni (in Istituto) ed Esercizi (in autonomia) con etichette di testo', async () => {
    vedi(<Piano />)
    const accoglienza = await screen.findByRole('region', { name: /accoglienza/i })
    expect(within(accoglienza).getAllByText(/Sessione · in Istituto/)).toHaveLength(2)
    expect(within(accoglienza).getAllByText(/Esercizio · in autonomia/)).toHaveLength(3)
  })

  it('mostra gli stati passato, in corso e futuro', async () => {
    vedi(<Piano />)
    const accoglienza = await screen.findByRole('region', { name: /accoglienza/i })
    expect(within(accoglienza).getByText('Svolta')).toBeInTheDocument()
    expect(within(accoglienza).getByText('In programma')).toBeInTheDocument()
    expect(within(accoglienza).getByText('Scaduto')).toBeInTheDocument()
    expect(within(accoglienza).getByText('Da svolgere ora')).toBeInTheDocument()
    expect(within(accoglienza).getByText('Da iniziare')).toBeInTheDocument()
  })

  it('mostra data, ora, luogo, Operatore, Tecnica e modalità di ogni Sessione', async () => {
    vedi(<Piano />)
    const sessione = (await screen.findByText('Giochi di presenza')).closest('li')!
    expect(within(sessione).getByText('Palcoscenico')).toBeInTheDocument()
    expect(within(sessione).getByText('Chiara Sorrentino')).toBeInTheDocument()
    expect(within(sessione).getByText('Musica e ritmo')).toBeInTheDocument()
    expect(within(sessione).getByText('Di gruppo')).toBeInTheDocument()
    expect(within(sessione).getByText(/\d{2}:\d{2}–\d{2}:\d{2}/)).toBeInTheDocument()
  })

  it('si apre sulla Fase attuale, con le attività passate e le altre Fasi chiuse', async () => {
    vedi(<Piano />)
    const accoglienza = await screen.findByRole('region', { name: /accoglienza/i })
    expect(within(accoglienza).getByText('Fase attuale').closest('details')).toHaveAttribute('open')
    const passate = within(accoglienza).getByText('Già passate: 2 attività').closest('details')!
    expect(passate).not.toHaveAttribute('open')
    expect(within(passate).getByText('Svolta')).toBeInTheDocument()
    expect(within(passate).queryByText('Da svolgere ora')).not.toBeInTheDocument()
    expect(screen.getByText('Macchie di colore').closest('details')).not.toHaveAttribute('open')
  })

  it('ordina le voci nel tempo dentro la Fase', async () => {
    vedi(<Piano />)
    const accoglienza = await screen.findByRole('region', { name: /accoglienza/i })
    const titoli = within(accoglienza)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(titoli).toEqual([
      'Colloquio di accoglienza',
      'Il quaderno dei tre pensieri',
      'Una linea al giorno',
      'Giochi di presenza',
      'Il gesto del mattino',
    ])
  })

  it('il titolo di un Esercizio porta alla sua pagina e indica la Sessione di origine', async () => {
    vedi(<Piano />)
    const link = await screen.findByRole('link', { name: 'Il quaderno dei tre pensieri' })
    expect(link).toHaveAttribute('href', '/area-riservata/esercizi/e1')
    const voce = link.closest('li')!
    expect(within(voce).getByText('Colloquio di accoglienza')).toBeInTheDocument()
  })

  it('con un errore di lettura permette di riprovare', async () => {
    mocks.pianoDiAttivita.mockRejectedValueOnce(new Error('rete'))
    vedi(<Piano />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/non siamo riusciti/i)
    expect(screen.getByRole('button', { name: /riprova/i })).toBeInTheDocument()
  })

  it('senza Fasi dà un messaggio chiaro', async () => {
    mocks.pianoDiAttivita.mockResolvedValue({ fasi: [] })
    vedi(<Piano />)
    expect(await screen.findByText(/non risulta ancora un piano di attività/i)).toBeInTheDocument()
  })
})

describe('Panoramica: prossima Sessione ed Esercizio in corso', () => {
  it('mostra la prossima Sessione con tutti i dettagli e l\'Esercizio in corso con la scadenza', async () => {
    vedi(<Panoramica />)
    const sessione = (await screen.findByRole('article', { name: /prossima sessione/i }))
    expect(within(sessione).getByText('Giochi di presenza')).toBeInTheDocument()
    expect(within(sessione).getByText('Fra 3 giorni')).toBeInTheDocument()
    expect(within(sessione).getByText('Palcoscenico')).toBeInTheDocument()
    expect(within(sessione).getByText('Chiara Sorrentino')).toBeInTheDocument()
    expect(within(sessione).getByText('Musica e ritmo')).toBeInTheDocument()
    expect(within(sessione).getByText('Di gruppo')).toBeInTheDocument()

    const esercizioInCorso = screen.getByRole('article', { name: /esercizio in corso/i })
    expect(within(esercizioInCorso).getByText('Una linea al giorno')).toBeInTheDocument()
    expect(within(esercizioInCorso).getByText('Scade fra 4 giorni')).toBeInTheDocument()
    expect(within(esercizioInCorso).getByRole('link', { name: /apri l'esercizio/i })).toHaveAttribute(
      'href',
      '/area-riservata/esercizi/e2',
    )
  })

  it('mette "Cosa ti aspetta" prima della Fase attuale', async () => {
    vedi(<Panoramica />)
    const titoli = (await screen.findAllByRole('heading', { level: 2 })).map((h) => h.textContent)
    expect(titoli.indexOf('Cosa ti aspetta')).toBeLessThan(titoli.indexOf('Accoglienza'))
  })

  it('ha la scorciatoia verso il Piano di attività', async () => {
    vedi(<Panoramica />)
    expect(await screen.findByRole('link', { name: /apri il piano di attività/i })).toHaveAttribute(
      'href',
      '/area-riservata/piano',
    )
  })

  it('senza Sessioni né Esercizi in corso dà messaggi chiari', async () => {
    mocks.pianoDiAttivita.mockResolvedValue({
      fasi: [fase('f1', 1, 'Accoglienza', -10, 10, [sessione('s1', -6, 'Colloquio')], [esercizio('e1', -6, -1, 'Vecchio')])],
    })
    vedi(<Panoramica />)
    const riquadroSessione = await screen.findByRole('article', { name: /prossima sessione/i })
    expect(within(riquadroSessione).getByText(/non hai sessioni in programma/i)).toBeInTheDocument()
    expect(within(riquadroSessione).getByRole('link', { name: 'Contatti' })).toHaveAttribute('href', '/contatti')
    const esercizioInCorso = screen.getByRole('article', { name: /esercizio in corso/i })
    expect(within(esercizioInCorso).getByText(/nessun esercizio da svolgere/i)).toBeInTheDocument()
    expect(within(esercizioInCorso).queryByRole('link')).not.toBeInTheDocument()
  })
})
