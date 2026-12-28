import { rilevaRischio } from '../../supabase/functions/_shared/assistente/rilevatoreRischio.ts'
import { RISPOSTA_DI_SICUREZZA } from '../../supabase/functions/_shared/assistente/rispostaDiSicurezza.ts'
import { supabase } from './supabase'
import { eUuid } from './uuid'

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
  /** `null` se non è stata creata alcuna Conversazione (Assistente non raggiungibile o salvataggio non riuscito). */
  conversazioneId: string | null
  /** `true` se l'Assistente non ha potuto rispondere: `risposta` è il messaggio cortese e nulla è stato salvato. */
  nonDisponibile: boolean
}

/** Quanto si aspetta il servizio prima di mostrare comunque la Risposta di sicurezza. */
export const ATTESA_SICUREZZA_MS = 6_000

/**
 * Invia un messaggio all'Assistente con l'accesso del Paziente. Se il messaggio contiene un
 * segnale di rischio, la Risposta di sicurezza arriva sempre: quando il servizio non risponde,
 * o risponde con un guasto, la si mostra da qui, senza salvarla.
 */
export async function inviaMessaggio(richiesta: RichiestaMessaggio): Promise<RispostaAssistente> {
  if (!rilevaRischio(richiesta.testo)) return chiamaAssistente(richiesta)

  const locale: RispostaAssistente = {
    risposta: RISPOSTA_DI_SICUREZZA,
    rispostaDiSicurezza: true,
    conversazioneId: richiesta.conversazioneId ?? null,
    nonDisponibile: false,
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const attesa = new Promise<RispostaAssistente>((risolvi) => {
    timer = setTimeout(() => risolvi(locale), ATTESA_SICUREZZA_MS)
  })
  const servizio = chiamaAssistente(richiesta).then(
    (esito) => (esito.rispostaDiSicurezza ? esito : locale),
    () => locale,
  )
  return Promise.race([servizio, attesa]).finally(() => clearTimeout(timer))
}

async function chiamaAssistente({ testo, conversazioneId, esercizioId }: RichiestaMessaggio): Promise<RispostaAssistente> {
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

/** I Messaggi di una Conversazione, dal più vecchio al più recente; nessuno se non esiste o non è del Paziente. */
export async function messaggi(conversazioneId: string): Promise<Messaggio[]> {
  if (!eUuid(conversazioneId)) return []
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
