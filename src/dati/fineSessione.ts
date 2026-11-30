/**
 * Perché la sessione è finita: `uscita` se il Paziente ha premuto "Esci",
 * `scaduta` se il servizio l'ha rifiutata (revocata o scaduta).
 */
export type MotivoFineSessione = 'uscita' | 'scaduta'

/** Messaggio mostrato al login quando la sessione non è più valida. */
export const MESSAGGIO_SESSIONE_SCADUTA = 'La sessione è scaduta, accedi di nuovo'

type Ascoltatore = (motivo: MotivoFineSessione) => void

const ascoltatori = new Set<Ascoltatore>()

/** Avvisa che la sessione sta per finire, e perché. Va chiamata PRIMA di chiudere la sessione sul servizio. */
export function annunciaFineSessione(motivo: MotivoFineSessione): void {
  ascoltatori.forEach((ascolta) => ascolta(motivo))
}

/** Ascolta la fine della sessione. Restituisce la funzione per disiscriversi. */
export function onFineSessione(ascolta: Ascoltatore): () => void {
  ascoltatori.add(ascolta)
  return () => {
    ascoltatori.delete(ascolta)
  }
}
