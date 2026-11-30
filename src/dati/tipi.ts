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

/** Modalità di una Sessione. */
export type Modalita = 'individuale' | 'gruppo'

/** Tecnica espressiva, ridotta a ciò che serve nel Piano di attività. */
export interface TecnicaEspressiva {
  /** Slug stabile: `arte`, `musica`, `teatro`, `scrittura`. */
  id: string
  nome: string
}

/** Operatore che conduce una Sessione. */
export interface OperatoreSessione {
  /** Slug stabile, lo stesso di `src/config/equipe.ts`. */
  id: string
  nome: string
  ruolo: string
}

/** Incontro in Istituto. */
export interface Sessione {
  id: string
  faseId: string
  /** Istante di inizio in ISO 8601 (colonna `timestamptz`). */
  inizio: string
  durataMinuti: number
  luogo: string
  operatore: OperatoreSessione
  tecnica: TecnicaEspressiva
  modalita: Modalita
  titolo: string
  descrizione: string
}

/** Attività in autonomia, con istruzioni passo-passo. */
export interface Esercizio {
  id: string
  faseId: string
  /** Sessione da cui nasce l'Esercizio, se c'è. */
  sessioneId: string | null
  titolo: string
  obiettivo: string
  materiali: string
  durataMinuti: number
  /** Passi nell'ordine di esecuzione. */
  istruzioni: string[]
  tecnica: TecnicaEspressiva
  assegnatoIl: DataIso
  scadenza: DataIso
}

/** Dove si trova un elemento del Piano rispetto a oggi. */
export type StatoTemporale = 'passato' | 'in-corso' | 'futuro'

/** Un elemento del Piano di attività: una Sessione o un Esercizio. */
export type VocePiano =
  | { tipo: 'sessione'; sessione: Sessione }
  | { tipo: 'esercizio'; esercizio: Esercizio }

/** Una Fase con i suoi elementi, ordinati nel tempo. */
export interface FasePiano extends Fase {
  voci: VocePiano[]
}

/** Piano di attività del Percorso IPEE: le Fasi, in ordine, con Sessioni ed Esercizi. */
export interface PianoDiAttivita {
  fasi: FasePiano[]
}

/** Sessione di accesso del Paziente, ridotta a ciò che serve alle pagine. */
export interface SessioneAccesso {
  userId: string
  email: string
}
