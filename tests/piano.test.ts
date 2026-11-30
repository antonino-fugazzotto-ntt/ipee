import {
  eserciziDelPiano,
  esercizioInCorso,
  giornoSessione,
  ordinaVoci,
  prossimaSessione,
  sessioniDelPiano,
  statoEsercizio,
  statoSessione,
  statoVoce,
} from '../src/dati/piano'
import type { Esercizio, FasePiano, PianoDiAttivita, Sessione } from '../src/dati/tipi'

function sessione(id: string, inizio: string, durataMinuti = 60): Sessione {
  return {
    id,
    faseId: 'f1',
    inizio,
    durataMinuti,
    luogo: 'Sala Musica',
    operatore: { id: 'chiara-sorrentino', nome: 'Chiara Sorrentino', ruolo: 'Operatrice espressiva' },
    tecnica: { id: 'musica', nome: 'Musica e ritmo' },
    modalita: 'individuale',
    titolo: `Sessione ${id}`,
    descrizione: '',
  }
}

function esercizio(id: string, assegnatoIl: string, scadenza: string): Esercizio {
  return {
    id,
    faseId: 'f1',
    sessioneId: null,
    titolo: `Esercizio ${id}`,
    obiettivo: '',
    materiali: '',
    durataMinuti: 10,
    istruzioni: ['Primo passo'],
    tecnica: { id: 'arte', nome: 'Arte e disegno' },
    assegnatoIl,
    scadenza,
  }
}

// Orari di Roma in inverno (UTC+1): 15:00 a Roma = 14:00Z.
const S_PASSATA = sessione('passata', '2026-11-20T15:00:00+01:00')
const S_OGGI = sessione('oggi', '2026-11-30T15:00:00+01:00', 60)
const S_FUTURA = sessione('futura', '2026-12-03T10:00:00+01:00')
const S_PIU_LONTANA = sessione('lontana', '2026-12-20T10:00:00+01:00')

describe('statoSessione', () => {
  it('è futura prima dell\'inizio, in corso fino alla fine esclusa, poi passata', () => {
    expect(statoSessione(S_OGGI, new Date('2026-11-30T14:59:59+01:00'))).toBe('futuro')
    expect(statoSessione(S_OGGI, new Date('2026-11-30T15:00:00+01:00'))).toBe('in-corso')
    expect(statoSessione(S_OGGI, new Date('2026-11-30T15:59:59+01:00'))).toBe('in-corso')
    expect(statoSessione(S_OGGI, new Date('2026-11-30T16:00:00+01:00'))).toBe('passato')
  })
})

describe('statoEsercizio', () => {
  const e = esercizio('e', '2026-11-28', '2026-12-02')

  it('è da fare dal giorno di assegnazione alla scadenza, estremi inclusi', () => {
    expect(statoEsercizio(e, '2026-11-27')).toBe('futuro')
    expect(statoEsercizio(e, '2026-11-28')).toBe('in-corso')
    expect(statoEsercizio(e, '2026-12-02')).toBe('in-corso')
    expect(statoEsercizio(e, '2026-12-03')).toBe('passato')
  })
})

describe('giornoSessione', () => {
  it('legge il giorno nel fuso dell\'Istituto, non in UTC', () => {
    expect(giornoSessione(sessione('x', '2026-11-30T23:30:00Z'))).toBe('2026-12-01')
    expect(giornoSessione(sessione('y', '2026-07-01T00:30:00+02:00'))).toBe('2026-07-01')
  })
})

describe('ordinaVoci', () => {
  it('mette Sessioni ed Esercizi in un\'unica sequenza nel tempo', () => {
    const voci = ordinaVoci(
      [S_FUTURA, S_PASSATA],
      [esercizio('dopo', '2026-12-01', '2026-12-08'), esercizio('prima', '2026-11-21', '2026-11-27')],
    )
    expect(
      voci.map((v) => (v.tipo === 'sessione' ? v.sessione.id : v.esercizio.id)),
    ).toEqual(['passata', 'prima', 'dopo', 'futura'])
  })

  it('nello stesso giorno mette prima la Sessione, poi gli Esercizi per scadenza', () => {
    const voci = ordinaVoci(
      [sessione('s', '2026-12-03T10:00:00+01:00')],
      [esercizio('lungo', '2026-12-03', '2026-12-10'), esercizio('breve', '2026-12-03', '2026-12-05')],
    )
    expect(voci.map((v) => (v.tipo === 'sessione' ? v.sessione.id : v.esercizio.id))).toEqual([
      's',
      'breve',
      'lungo',
    ])
  })

  it('a pari giorno ordina le Sessioni per orario', () => {
    const voci = ordinaVoci(
      [sessione('sera', '2026-12-03T17:00:00+01:00'), sessione('mattina', '2026-12-03T10:00:00+01:00')],
      [],
    )
    expect(voci.map((v) => (v.tipo === 'sessione' ? v.sessione.id : ''))).toEqual(['mattina', 'sera'])
  })
})

describe('prossimaSessione', () => {
  const tutte = [S_PIU_LONTANA, S_FUTURA, S_PASSATA, S_OGGI]

  it('sceglie la prima Sessione non ancora finita, qualunque sia l\'ordine in ingresso', () => {
    expect(prossimaSessione(tutte, new Date('2026-11-30T09:00:00+01:00'))?.id).toBe('oggi')
    expect(prossimaSessione(tutte, new Date('2026-11-30T16:30:00+01:00'))?.id).toBe('futura')
  })

  it('una Sessione in corso in questo momento conta ancora come prossima', () => {
    expect(prossimaSessione(tutte, new Date('2026-11-30T15:20:00+01:00'))?.id).toBe('oggi')
  })

  it('restituisce null se sono tutte passate o non ce ne sono', () => {
    expect(prossimaSessione([S_PASSATA], new Date('2026-11-30T09:00:00+01:00'))).toBeNull()
    expect(prossimaSessione([], new Date())).toBeNull()
  })
})

describe('esercizioInCorso', () => {
  it('sceglie l\'Esercizio da svolgere oggi, ignorando passati e futuri', () => {
    const esercizi = [
      esercizio('scaduto', '2026-11-20', '2026-11-27'),
      esercizio('attuale', '2026-11-27', '2026-12-04'),
      esercizio('futuro', '2026-12-05', '2026-12-12'),
    ]
    expect(esercizioInCorso(esercizi, '2026-11-30')?.id).toBe('attuale')
  })

  it('se ce ne sono più d\'uno, prende quello che scade prima', () => {
    const esercizi = [esercizio('lungo', '2026-11-25', '2026-12-10'), esercizio('breve', '2026-11-29', '2026-12-01')]
    expect(esercizioInCorso(esercizi, '2026-11-30')?.id).toBe('breve')
  })

  it('l\'ultimo giorno utile è ancora in corso; il giorno dopo no', () => {
    const esercizi = [esercizio('ultimo', '2026-11-24', '2026-11-30')]
    expect(esercizioInCorso(esercizi, '2026-11-30')?.id).toBe('ultimo')
    expect(esercizioInCorso(esercizi, '2026-12-01')).toBeNull()
  })

  it('restituisce null se non ce n\'è nessuno', () => {
    expect(esercizioInCorso([], '2026-11-30')).toBeNull()
  })
})

describe('Piano di attività: elenchi piatti e stato delle voci', () => {
  const fase = (id: string, ordine: number, sessioni: Sessione[], esercizi: Esercizio[]): FasePiano => ({
    id,
    ordine,
    nome: `Fase ${ordine}`,
    descrizione: '',
    dataInizio: '2026-11-01',
    dataFine: '2026-12-31',
    voci: ordinaVoci(sessioni, esercizi),
  })
  const piano: PianoDiAttivita = {
    fasi: [
      fase('f1', 1, [S_PASSATA, S_OGGI], [esercizio('a', '2026-11-21', '2026-11-27')]),
      fase('f2', 2, [S_FUTURA], [esercizio('b', '2026-12-01', '2026-12-08')]),
    ],
  }

  it('raccoglie Sessioni ed Esercizi di tutte le Fasi in ordine di tempo', () => {
    expect(sessioniDelPiano(piano).map((s) => s.id)).toEqual(['passata', 'oggi', 'futura'])
    expect(eserciziDelPiano(piano).map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('statoVoce usa l\'istante per le Sessioni e il giorno per gli Esercizi', () => {
    const adesso = new Date(2026, 10, 30, 15, 30) // 30 novembre 2026, ora locale
    const [sessioneOggi] = piano.fasi[0].voci.filter((v) => v.tipo === 'sessione' && v.sessione.id === 'oggi')
    expect(statoVoce(sessioneOggi, new Date('2026-11-30T15:30:00+01:00'))).toBe('in-corso')
    const [esercizioB] = piano.fasi[1].voci.filter((v) => v.tipo === 'esercizio')
    expect(statoVoce(esercizioB, adesso)).toBe('futuro')
  })
})
