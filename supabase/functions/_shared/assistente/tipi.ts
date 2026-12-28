/**
 * Tipi del gestore dell'Assistente. Il modulo è indipendente dal runtime: gira in
 * Deno (Edge Function) e in Node (Vitest). Niente import da `src/` né dipendenze npm.
 */

export type RuoloMessaggio = 'paziente' | 'assistente'

export interface MessaggioStorico {
  ruolo: RuoloMessaggio
  testo: string
}

/** Il Paziente autenticato: solo ciò che serve (id per salvare, nome per il prompt). */
export interface PazienteAutenticato {
  id: string
  /** Scheda anagrafica minima: soltanto il nome. */
  nome: string
}

export interface SessionePiano {
  titolo: string
  /** ISO 8601 */
  inizio: string
  durataMinuti: number
  luogo: string
  operatore: { nome: string; ruolo: string }
  tecnica: string
  modalita: 'individuale' | 'gruppo'
  descrizione: string
}

export interface EsercizioPiano {
  id: string
  titolo: string
  obiettivo: string
  materiali: string
  durataMinuti: number
  /** Passi nell'ordine di esecuzione. */
  istruzioni: string[]
  tecnica: string
  /** AAAA-MM-GG */
  assegnatoIl: string
  scadenza: string
}

export interface FasePianoPrompt {
  ordine: number
  nome: string
  descrizione: string
  /** AAAA-MM-GG */
  dataInizio: string
  dataFine: string
  sessioni: SessionePiano[]
  esercizi: EsercizioPiano[]
}

/** Piano di attività del Paziente, nella forma che serve al prompt. */
export interface PianoPrompt {
  fasi: FasePianoPrompt[]
}

/** Richiesta all'Assistente (contratto del gestore, spec: "Assistente handler"). */
export interface RichiestaAssistente {
  paziente: PazienteAutenticato
  testo: string
  conversazioneId?: string | null
  /** Esercizio su cui il Paziente sta chiedendo, se la pagina lo indica. */
  esercizioId?: string | null
}

export interface RispostaGestore {
  risposta: string
  rispostaDiSicurezza: boolean
  /** `null` se non è stata creata alcuna Conversazione: Gemini non disponibile, o Risposta di sicurezza non salvata. */
  conversazioneId: string | null
  /** `true` quando Gemini non ha risposto: `risposta` è il messaggio cortese, non salvato. */
  nonDisponibile: boolean
}

/** Gemini, iniettato. Lancia un errore se non può rispondere. */
export interface ClienteGemini {
  genera(richiesta: {
    istruzioniDiSistema: string
    contenuti: { ruolo: 'user' | 'model'; testo: string }[]
  }): Promise<string>
}

/** Accesso ai dati, iniettato. In produzione lavora con il JWT del Paziente: la RLS vale. */
export interface RepositoryAssistente {
  piano(): Promise<PianoPrompt>
  /** `null` se la Conversazione non esiste o non è del Paziente. */
  conversazione(id: string): Promise<{ id: string } | null>
  /** Ultimi `limite` Messaggi, dal più vecchio al più recente. */
  messaggiRecenti(conversazioneId: string, limite: number): Promise<MessaggioStorico[]>
  creaConversazione(pazienteId: string, titolo: string): Promise<string>
  salvaMessaggio(messaggio: {
    conversazioneId: string
    ruolo: RuoloMessaggio
    testo: string
    rispostaDiSicurezza: boolean
  }): Promise<void>
}

export interface DipendenzeGestore {
  gemini: ClienteGemini
  repository: RepositoryAssistente
  /** Per i test; di default `new Date()`. */
  adesso?: () => Date
}

/** Errore dovuto alla richiesta (non a Gemini): l'adattatore lo traduce in 4xx. */
export class ErroreRichiesta extends Error {
  constructor(
    message: string,
    readonly stato: 400 | 404 = 400,
  ) {
    super(message)
    this.name = 'ErroreRichiesta'
  }
}
