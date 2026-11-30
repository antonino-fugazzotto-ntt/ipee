import { supabase } from './supabase'
import type { DataIso, Esercizio, Fase, TecnicaEspressiva } from './tipi'

/** Sessione da cui nasce un Esercizio, ridotta a ciò che serve per rimandare al Piano. */
export interface SessioneCollegata {
  id: string
  titolo: string
  /** Istante di inizio in ISO 8601. */
  inizio: string
}

/** Un Esercizio con il suo contesto nel Percorso IPEE: la Fase e l'eventuale Sessione collegata. */
export interface DettaglioEsercizio {
  esercizio: Esercizio
  fase: Pick<Fase, 'id' | 'ordine' | 'nome'>
  sessione: SessioneCollegata | null
}

interface RigaEsercizio {
  id: string
  fase_id: string
  sessione_id: string | null
  titolo: string
  obiettivo: string
  materiali: string
  durata_minuti: number
  istruzioni: string[]
  assegnato_il: DataIso
  scadenza: DataIso
  tecnica: TecnicaEspressiva
  fase: Pick<Fase, 'id' | 'ordine' | 'nome'>
  sessione: SessioneCollegata | null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * L'Esercizio con la Fase e la Sessione collegata. Restituisce `null` se non esiste o non è
 * del Paziente: con la RLS le due cose sono indistinguibili (zero righe), quindi non c'è errore.
 */
export async function esercizio(id: string): Promise<DettaglioEsercizio | null> {
  // Un id che non è un uuid non può esistere: Postgres lo rifiuterebbe con un errore tecnico.
  if (!UUID.test(id)) return null

  const { data, error } = await supabase
    .from('esercizi')
    .select(
      `id, fase_id, sessione_id, titolo, obiettivo, materiali, durata_minuti, istruzioni, assegnato_il, scadenza,
       tecnica:tecniche_espressive(id, nome),
       fase:fasi(id, ordine, nome),
       sessione:sessioni(id, titolo, inizio)`,
    )
    .eq('id', id)
    .maybeSingle<RigaEsercizio>()
  if (error) throw new Error(`Lettura dell'Esercizio non riuscita: ${error.message}`)
  if (!data) return null

  return {
    esercizio: {
      id: data.id,
      faseId: data.fase_id,
      sessioneId: data.sessione_id,
      titolo: data.titolo,
      obiettivo: data.obiettivo,
      materiali: data.materiali,
      durataMinuti: data.durata_minuti,
      istruzioni: data.istruzioni,
      tecnica: data.tecnica,
      assegnatoIl: data.assegnato_il,
      scadenza: data.scadenza,
    },
    fase: data.fase,
    sessione: data.sessione,
  }
}
