import { supabase } from './supabase'
import type { DataIso, OperatoreSessione, Paziente } from './tipi'

/** Scheda anagrafica del Paziente, con la data di inizio del Percorso e l'Operatore di riferimento. */
export interface SchedaAnagrafica {
  paziente: Paziente
  /** Inizio del Percorso IPEE più recente; `null` se il Paziente non ne ha. */
  dataInizioPercorso: DataIso | null
  /** Operatore di riferimento; `null` se non è ancora stato assegnato. */
  operatore: OperatoreSessione | null
}

interface RigaScheda {
  id: string
  nome: string
  cognome: string
  data_nascita: DataIso
  email: string
  telefono: string
  citta: string
  operatore: OperatoreSessione | null
  percorsi: { data_inizio: DataIso }[]
}

/** La Scheda anagrafica del Paziente collegato alla sessione; `null` se non c'è. */
export async function schedaAnagrafica(): Promise<SchedaAnagrafica | null> {
  // La RLS restituisce al più la riga del Paziente che ha fatto l'accesso.
  const { data, error } = await supabase
    .from('pazienti')
    .select(
      `id, nome, cognome, data_nascita, email, telefono, citta,
       operatore:operatori(id, nome, ruolo),
       percorsi(data_inizio)`,
    )
    .maybeSingle<RigaScheda>()
  if (error) throw new Error(`Lettura della Scheda anagrafica non riuscita: ${error.message}`)
  if (!data) return null

  const inizi = data.percorsi.map((p) => p.data_inizio).sort()
  return {
    paziente: {
      id: data.id,
      nome: data.nome,
      cognome: data.cognome,
      dataNascita: data.data_nascita,
      email: data.email,
      telefono: data.telefono,
      citta: data.citta,
    },
    dataInizioPercorso: inizi.at(-1) ?? null,
    operatore: data.operatore,
  }
}
