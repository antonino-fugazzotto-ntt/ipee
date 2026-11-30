/** Tipi di dominio del livello di accesso ai dati: nomi in italiano come nel GLOSSARY. */

/** Data di calendario nel formato `AAAA-MM-GG` (colonne `date` di Postgres). */
export type DataIso = string

export interface Paziente {
  id: string
  nome: string
  cognome: string
  dataNascita: DataIso
  email: string
  telefono: string
  citta: string
}

export interface Fase {
  id: string
  ordine: number
  nome: string
  descrizione: string
  dataInizio: DataIso
  dataFine: DataIso
}

export type StatoPercorso = 'non-iniziato' | 'in-corso' | 'concluso'

export interface Avanzamento {
  stato: StatoPercorso
  /** Giorno del Percorso in cui ci si trova (1 = primo giorno); 0 se non è iniziato. */
  giornoCorrente: number
  giorniTotali: number
  /** Percentuale intera, da 0 a 100. */
  percentuale: number
}

export interface PercorsoIpee {
  id: string
  dataInizio: DataIso
  dataFine: DataIso
  /** Ordinate per `ordine`. */
  fasi: Fase[]
  /** Fase in cui ci si trova oggi; `null` se il Percorso non è ancora iniziato. */
  faseAttuale: Fase | null
  avanzamento: Avanzamento
}

/** Sessione di accesso del Paziente, ridotta a ciò che serve alle pagine. */
export interface SessioneAccesso {
  userId: string
  email: string
}
