import { avanzamentoPercorso, faseAttuale, oggiIso } from '../src/dati/percorso'
import type { Fase } from '../src/dati/tipi'

function fase(ordine: number, dataInizio: string, dataFine: string): Fase {
  return { id: `f${ordine}`, ordine, nome: `Fase ${ordine}`, descrizione: '', dataInizio, dataFine }
}

// Quattro Fasi consecutive: 21 + 56 + 21 + 14 giorni = 112 giorni.
const fasi = [
  fase(1, '2026-01-01', '2026-01-21'),
  fase(2, '2026-01-22', '2026-03-18'),
  fase(3, '2026-03-19', '2026-04-08'),
  fase(4, '2026-04-09', '2026-04-22'),
]

describe('faseAttuale', () => {
  it('sceglie la Fase che contiene la data di oggi, anche ai due estremi', () => {
    expect(faseAttuale(fasi, '2026-01-01')?.ordine).toBe(1)
    expect(faseAttuale(fasi, '2026-01-21')?.ordine).toBe(1)
    expect(faseAttuale(fasi, '2026-01-22')?.ordine).toBe(2)
    expect(faseAttuale(fasi, '2026-03-01')?.ordine).toBe(2)
    expect(faseAttuale(fasi, '2026-04-22')?.ordine).toBe(4)
  })

  it('non dipende dall\'ordine con cui arrivano le Fasi', () => {
    expect(faseAttuale([...fasi].reverse(), '2026-03-20')?.ordine).toBe(3)
  })

  it('restituisce null prima dell\'inizio del Percorso', () => {
    expect(faseAttuale(fasi, '2025-12-31')).toBeNull()
  })

  it('a Percorso concluso resta sull\'ultima Fase', () => {
    expect(faseAttuale(fasi, '2026-09-01')?.ordine).toBe(4)
  })

  it('in un intervallo tra due Fasi resta sull\'ultima iniziata', () => {
    const conBuco = [fase(1, '2026-01-01', '2026-01-10'), fase(2, '2026-01-15', '2026-01-31')]
    expect(faseAttuale(conBuco, '2026-01-12')?.ordine).toBe(1)
  })

  it('senza Fasi restituisce null', () => {
    expect(faseAttuale([], '2026-01-01')).toBeNull()
  })
})

describe('avanzamentoPercorso', () => {
  const percorso = { dataInizio: '2026-01-01', dataFine: '2026-04-22' }

  it('il primo giorno è all\'inizio del Percorso', () => {
    expect(avanzamentoPercorso(percorso, '2026-01-01')).toEqual({
      stato: 'in-corso',
      giornoCorrente: 1,
      giorniTotali: 112,
      percentuale: 1,
    })
  })

  it('a metà Percorso segna circa il 50%', () => {
    const a = avanzamentoPercorso(percorso, '2026-02-26')
    expect(a.stato).toBe('in-corso')
    expect(a.giornoCorrente).toBe(57)
    expect(a.percentuale).toBe(51)
  })

  it('l\'ultimo giorno è al 100% ma ancora in corso', () => {
    const a = avanzamentoPercorso(percorso, '2026-04-22')
    expect(a).toMatchObject({ stato: 'in-corso', giornoCorrente: 112, percentuale: 100 })
  })

  it('prima dell\'inizio non è iniziato, dopo la fine è concluso', () => {
    expect(avanzamentoPercorso(percorso, '2025-12-01')).toMatchObject({
      stato: 'non-iniziato',
      giornoCorrente: 0,
      percentuale: 0,
    })
    expect(avanzamentoPercorso(percorso, '2026-06-01')).toMatchObject({
      stato: 'concluso',
      giornoCorrente: 112,
      percentuale: 100,
    })
  })
})

describe('oggiIso', () => {
  it('usa la data locale, non quella UTC', () => {
    expect(oggiIso(new Date(2026, 10, 30, 0, 30))).toBe('2026-11-30')
    expect(oggiIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
