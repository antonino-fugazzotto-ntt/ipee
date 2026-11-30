import { supabase } from './supabase'

export type RuoloMessaggio = 'paziente' | 'assistente'

export interface Conversazione {
  id: string
  titolo: string
  /** Istante di creazione in ISO 8601. */
  creataIl: string
}

export interface Messaggio {
  id: string
  ruolo: RuoloMessaggio
  testo: string
  /** `true` se è la Risposta di sicurezza. */
  rispostaDiSicurezza: boolean
  creatoIl: string
}

export interface RichiestaMessaggio {
  testo: string
  /** Se manca, l'Assistente crea una nuova Conversazione. */
  conversazioneId?: string | null
  /** Esercizio su cui il Paziente sta chiedendo. */
  esercizioId?: string | null
}

export interface RispostaAssistente {
  risposta: string
  rispostaDiSicurezza: boolean
  /** `null` se l'Assistente non era disponibile e non è stata creata alcuna Conversazione. */
  conversazioneId: string | null
  /** `true` se l'Assistente non ha potuto rispondere: `risposta` è il messaggio cortese e nulla è stato salvato. */
  nonDisponibile: boolean
}

/** Invia un messaggio all'Assistente (Edge Function `assistente`) con l'accesso del Paziente. */
export async function inviaMessaggio({ testo, conversazioneId, esercizioId }: RichiestaMessaggio): Promise<RispostaAssistente> {
  const { data, error } = await supabase.functions.invoke<RispostaAssistente>('assistente', {
    body: { testo, conversazioneId: conversazioneId ?? null, esercizioId: esercizioId ?? null },
  })
  if (error || !data) throw new Error(`Invio del messaggio non riuscito: ${error?.message ?? 'risposta vuota'}`)
  return data
}

interface RigaConversazione {
  id: string
  titolo: string
  creata_il: string
}

/** Le Conversazioni del Paziente, dalla più recente. */
export async function conversazioni(): Promise<Conversazione[]> {
  const { data, error } = await supabase
    .from('conversazioni')
    .select('id, titolo, creata_il')
    .order('creata_il', { ascending: false })
    .returns<RigaConversazione[]>()
  if (error) throw new Error(`Lettura delle Conversazioni non riuscita: ${error.message}`)
  return (data ?? []).map((r) => ({ id: r.id, titolo: r.titolo, creataIl: r.creata_il }))
}

interface RigaMessaggio {
  id: string
  ruolo: RuoloMessaggio
  testo: string
  risposta_di_sicurezza: boolean
  creato_il: string
}

/** I Messaggi di una Conversazione, dal più vecchio al più recente. */
export async function messaggi(conversazioneId: string): Promise<Messaggio[]> {
  const { data, error } = await supabase
    .from('messaggi')
    .select('id, ruolo, testo, risposta_di_sicurezza, creato_il')
    .eq('conversazione_id', conversazioneId)
    .order('creato_il', { ascending: true })
    .returns<RigaMessaggio[]>()
  if (error) throw new Error(`Lettura dei Messaggi non riuscita: ${error.message}`)
  return (data ?? []).map((r) => ({
    id: r.id,
    ruolo: r.ruolo,
    testo: r.testo,
    rispostaDiSicurezza: r.risposta_di_sicurezza,
    creatoIl: r.creato_il,
  }))
}
