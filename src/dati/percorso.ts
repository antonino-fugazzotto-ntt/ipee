import type { Avanzamento, DataIso, Fase } from './tipi'

const MS_GIORNO = 24 * 60 * 60 * 1000

function giornoAssoluto(data: DataIso): number {
  const [anno, mese, giorno] = data.split('-').map(Number)
  return Math.round(Date.UTC(anno, mese - 1, giorno) / MS_GIORNO)
}

/** La data di oggi nel fuso locale, come `AAAA-MM-GG`. */
export function oggiIso(adesso: Date = new Date()): DataIso {
  const mese = String(adesso.getMonth() + 1).padStart(2, '0')
  const giorno = String(adesso.getDate()).padStart(2, '0')
  return `${adesso.getFullYear()}-${mese}-${giorno}`
}

/**
 * La Fase in cui ci si trova alla data indicata: l'ultima già iniziata.
 * Prima dell'inizio del Percorso non c'è nessuna Fase attuale; a Percorso
 * concluso resta l'ultima.
 */
export function faseAttuale(fasi: readonly Fase[], oggi: DataIso): Fase | null {
  const iniziate = fasi.filter((f) => f.dataInizio <= oggi)
  if (iniziate.length === 0) return null
  return iniziate.reduce((ultima, f) => (f.ordine > ultima.ordine ? f : ultima))
}

/** Giorno del Percorso e percentuale di avanzamento alla data indicata. */
export function avanzamentoPercorso(
  percorso: { dataInizio: DataIso; dataFine: DataIso },
  oggi: DataIso,
): Avanzamento {
  const giorniTotali = giornoAssoluto(percorso.dataFine) - giornoAssoluto(percorso.dataInizio) + 1
  const trascorsi = giornoAssoluto(oggi) - giornoAssoluto(percorso.dataInizio) + 1

  if (trascorsi < 1) {
    return { stato: 'non-iniziato', giornoCorrente: 0, giorniTotali, percentuale: 0 }
  }
  if (trascorsi > giorniTotali) {
    return { stato: 'concluso', giornoCorrente: giorniTotali, giorniTotali, percentuale: 100 }
  }
  return {
    stato: 'in-corso',
    giornoCorrente: trascorsi,
    giorniTotali,
    percentuale: Math.round((trascorsi / giorniTotali) * 100),
  }
}
