import { FUSO_ISTITUTO } from '../../dati'
import type { DataIso, Modalita } from '../../dati'

/** `2026-11-30` → `30 novembre`. */
export function giornoMese(data: DataIso): string {
  return new Date(`${data}T00:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })
}

/** `2026-11-30` → `30 novembre 2026`. */
export function dataEstesa(data: DataIso): string {
  return new Date(`${data}T00:00:00`).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const OPZIONI_ORA: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: FUSO_ISTITUTO }

/** `2026-12-02T15:00:00+01:00` → `mercoledì 2 dicembre` (giorno a Roma). */
export function giornoSettimana(inizio: string): string {
  return new Date(inizio).toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: FUSO_ISTITUTO,
  })
}

/** `2026-12-02T15:00:00+01:00`, 90 → `15:00–16:30` (ora di Roma). */
export function fasciaOraria(inizio: string, durataMinuti: number): string {
  const da = new Date(inizio)
  const a = new Date(da.getTime() + durataMinuti * 60_000)
  const ora = (d: Date) => d.toLocaleTimeString('it-IT', OPZIONI_ORA)
  return `${ora(da)}–${ora(a)}`
}

const MS_GIORNO = 24 * 60 * 60 * 1000

function giornoAssoluto(data: DataIso): number {
  const [anno, mese, giorno] = data.split('-').map(Number)
  return Math.round(Date.UTC(anno, mese - 1, giorno) / MS_GIORNO)
}

/** Distanza in giorni di calendario: `oggi`, `domani`, `ieri`, `fra 3 giorni`, `3 giorni fa`. */
export function distanzaInGiorni(data: DataIso, oggi: DataIso): string {
  const d = giornoAssoluto(data) - giornoAssoluto(oggi)
  if (d === 0) return 'oggi'
  if (d === 1) return 'domani'
  if (d === -1) return 'ieri'
  return d > 0 ? `fra ${d} giorni` : `${-d} giorni fa`
}

/** `individuale` → `Individuale`, `gruppo` → `Di gruppo`. */
export function etichettaModalita(modalita: Modalita): string {
  return modalita === 'gruppo' ? 'Di gruppo' : 'Individuale'
}

/** Nome del giorno abbreviato e numero, per la colonna delle date del Piano: `mer`, `2`, `dic`. */
export function dataCompatta(data: DataIso): { giorno: string; numero: string; mese: string } {
  const d = new Date(`${data}T00:00:00`)
  return {
    giorno: d.toLocaleDateString('it-IT', { weekday: 'short' }).replace('.', ''),
    numero: String(d.getDate()),
    mese: d.toLocaleDateString('it-IT', { month: 'short' }).replace('.', ''),
  }
}
