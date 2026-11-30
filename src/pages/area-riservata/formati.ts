import type { DataIso } from '../../dati'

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
