import { oggiIso } from './percorso'
import type { DataIso, Esercizio, PianoDiAttivita, Sessione, StatoTemporale, VocePiano } from './tipi'

/** Le Sessioni sono in presenza: giorno e ora si leggono sempre nel fuso dell'Istituto. */
export const FUSO_ISTITUTO = 'Europe/Rome'

const GIORNO_ISTITUTO = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO_ISTITUTO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function istante(iso: string): number {
  return new Date(iso).getTime()
}

/** Il giorno di calendario (a Roma) in cui inizia la Sessione, come `AAAA-MM-GG`. */
export function giornoSessione(sessione: Pick<Sessione, 'inizio'>): DataIso {
  return GIORNO_ISTITUTO.format(new Date(sessione.inizio))
}

/** Passata se è finita, in corso se è iniziata e non ancora finita, futura se deve iniziare. */
export function statoSessione(
  sessione: Pick<Sessione, 'inizio' | 'durataMinuti'>,
  adesso: Date = new Date(),
): StatoTemporale {
  const inizio = istante(sessione.inizio)
  if (adesso.getTime() < inizio) return 'futuro'
  if (adesso.getTime() < inizio + sessione.durataMinuti * 60_000) return 'in-corso'
  return 'passato'
}

/** Da fare dal giorno di assegnazione alla scadenza inclusa; prima è futuro, dopo è passato. */
export function statoEsercizio(
  esercizio: Pick<Esercizio, 'assegnatoIl' | 'scadenza'>,
  oggi: DataIso = oggiIso(),
): StatoTemporale {
  if (oggi < esercizio.assegnatoIl) return 'futuro'
  if (oggi > esercizio.scadenza) return 'passato'
  return 'in-corso'
}

/** Stato temporale di una voce del Piano. */
export function statoVoce(voce: VocePiano, adesso: Date = new Date()): StatoTemporale {
  return voce.tipo === 'sessione'
    ? statoSessione(voce.sessione, adesso)
    : statoEsercizio(voce.esercizio, oggiIso(adesso))
}

function giornoVoce(voce: VocePiano): DataIso {
  return voce.tipo === 'sessione' ? giornoSessione(voce.sessione) : voce.esercizio.assegnatoIl
}

/**
 * Unisce Sessioni ed Esercizi in un'unica sequenza nel tempo: per giorno
 * (data della Sessione, data di assegnazione dell'Esercizio); nello stesso giorno
 * prima le Sessioni, in ordine d'orario, poi gli Esercizi per scadenza.
 */
export function ordinaVoci(sessioni: readonly Sessione[], esercizi: readonly Esercizio[]): VocePiano[] {
  const voci: VocePiano[] = [
    ...sessioni.map((sessione) => ({ tipo: 'sessione' as const, sessione })),
    ...esercizi.map((esercizio) => ({ tipo: 'esercizio' as const, esercizio })),
  ]
  return voci.sort((a, b) => {
    const perGiorno = giornoVoce(a).localeCompare(giornoVoce(b))
    if (perGiorno !== 0) return perGiorno
    if (a.tipo === 'sessione' && b.tipo === 'sessione') {
      return istante(a.sessione.inizio) - istante(b.sessione.inizio)
    }
    if (a.tipo === 'esercizio' && b.tipo === 'esercizio') {
      return a.esercizio.scadenza.localeCompare(b.esercizio.scadenza)
    }
    return a.tipo === 'sessione' ? -1 : 1
  })
}

/** Tutte le Sessioni del Piano, in ordine di tempo. */
export function sessioniDelPiano(piano: PianoDiAttivita): Sessione[] {
  return piano.fasi
    .flatMap((fase) => fase.voci)
    .flatMap((voce) => (voce.tipo === 'sessione' ? [voce.sessione] : []))
    .sort((a, b) => istante(a.inizio) - istante(b.inizio))
}

/** Tutti gli Esercizi del Piano, per data di assegnazione. */
export function eserciziDelPiano(piano: PianoDiAttivita): Esercizio[] {
  return piano.fasi
    .flatMap((fase) => fase.voci)
    .flatMap((voce) => (voce.tipo === 'esercizio' ? [voce.esercizio] : []))
    .sort((a, b) => a.assegnatoIl.localeCompare(b.assegnatoIl) || a.scadenza.localeCompare(b.scadenza))
}

/** La prima Sessione non ancora finita (anche una in corso in questo momento); `null` se non ce ne sono. */
export function prossimaSessione(sessioni: readonly Sessione[], adesso: Date = new Date()): Sessione | null {
  const davanti = sessioni
    .filter((s) => statoSessione(s, adesso) !== 'passato')
    .sort((a, b) => istante(a.inizio) - istante(b.inizio))
  return davanti[0] ?? null
}

/** L'Esercizio da svolgere oggi: se sono più d'uno, quello che scade prima; `null` se non ce n'è. */
export function esercizioInCorso(esercizi: readonly Esercizio[], oggi: DataIso = oggiIso()): Esercizio | null {
  const inCorso = esercizi
    .filter((e) => statoEsercizio(e, oggi) === 'in-corso')
    .sort((a, b) => a.scadenza.localeCompare(b.scadenza) || a.assegnatoIl.localeCompare(b.assegnatoIl))
  return inCorso[0] ?? null
}
