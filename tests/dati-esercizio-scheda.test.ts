const mocks = vi.hoisted(() => ({
  maybeSingle: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  from: vi.fn(),
}))

vi.mock('../src/dati/supabase', () => {
  const query = { select: mocks.select, eq: mocks.eq, maybeSingle: mocks.maybeSingle }
  mocks.select.mockReturnValue(query)
  mocks.eq.mockReturnValue(query)
  mocks.from.mockReturnValue(query)
  return { supabase: { from: mocks.from } }
})

import { esercizio } from '../src/dati/esercizio'
import { schedaAnagrafica } from '../src/dati/schedaAnagrafica'

const ID = 'f0000000-0000-4000-8000-000000000101'

afterEach(() => {
  mocks.maybeSingle.mockReset()
})

describe('esercizio(id)', () => {
  it('con un id che non è un uuid dà null senza interrogare il database', async () => {
    expect(await esercizio('non-un-uuid')).toBeNull()
    expect(await esercizio('')).toBeNull()
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('senza righe (non esiste o non è del Paziente) dà null, non un errore', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null })
    expect(await esercizio(ID)).toBeNull()
    expect(mocks.eq).toHaveBeenCalledWith('id', ID)
  })

  it('trasforma la riga in Esercizio con Fase e Sessione collegata', async () => {
    mocks.maybeSingle.mockResolvedValue({
      data: {
        id: ID,
        fase_id: 'fase-1',
        sessione_id: 'sess-1',
        titolo: 'Titolo',
        obiettivo: 'Obiettivo',
        materiali: 'Materiali',
        durata_minuti: 20,
        istruzioni: ['a', 'b'],
        assegnato_il: '2026-11-20',
        scadenza: '2026-11-27',
        tecnica: { id: 'arte', nome: 'Arte e disegno' },
        fase: { id: 'fase-1', ordine: 1, nome: 'Accoglienza' },
        sessione: { id: 'sess-1', titolo: 'Colloquio', inizio: '2026-11-20T10:00:00+01:00' },
      },
      error: null,
    })
    expect(await esercizio(ID)).toEqual({
      esercizio: {
        id: ID,
        faseId: 'fase-1',
        sessioneId: 'sess-1',
        titolo: 'Titolo',
        obiettivo: 'Obiettivo',
        materiali: 'Materiali',
        durataMinuti: 20,
        istruzioni: ['a', 'b'],
        tecnica: { id: 'arte', nome: 'Arte e disegno' },
        assegnatoIl: '2026-11-20',
        scadenza: '2026-11-27',
      },
      fase: { id: 'fase-1', ordine: 1, nome: 'Accoglienza' },
      sessione: { id: 'sess-1', titolo: 'Colloquio', inizio: '2026-11-20T10:00:00+01:00' },
    })
  })

  it('un errore di lettura è un errore vero', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: { message: 'boom' } })
    await expect(esercizio(ID)).rejects.toThrow(/non riuscita/)
  })
})

describe('schedaAnagrafica()', () => {
  const riga = {
    id: 'p1',
    nome: 'Giulia',
    cognome: 'Ferrante',
    data_nascita: '1996-03-14',
    email: 'g@x.example',
    telefono: '1',
    citta: 'Roma',
    operatore: { id: 'elena-rinaldi', nome: 'Elena Rinaldi', ruolo: 'Psicologa' },
    percorsi: [{ data_inizio: '2026-01-10' }, { data_inizio: '2026-11-20' }],
  }

  it('senza riga dà null', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null })
    expect(await schedaAnagrafica()).toBeNull()
  })

  it('unisce Paziente, inizio del Percorso più recente e Operatore di riferimento', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: riga, error: null })
    expect(await schedaAnagrafica()).toEqual({
      paziente: {
        id: 'p1',
        nome: 'Giulia',
        cognome: 'Ferrante',
        dataNascita: '1996-03-14',
        email: 'g@x.example',
        telefono: '1',
        citta: 'Roma',
      },
      dataInizioPercorso: '2026-11-20',
      operatore: { id: 'elena-rinaldi', nome: 'Elena Rinaldi', ruolo: 'Psicologa' },
    })
  })

  it('senza Operatore né Percorso restituisce null in quei campi', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { ...riga, operatore: null, percorsi: [] }, error: null })
    expect(await schedaAnagrafica()).toMatchObject({ dataInizioPercorso: null, operatore: null })
  })
})
