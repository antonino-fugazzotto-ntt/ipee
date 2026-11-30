import { avanzamentoPercorso, faseAttuale, oggiIso } from './percorso'
import { supabase } from './supabase'
import type { DataIso, Fase, Paziente, PercorsoIpee } from './tipi'

interface RigaPaziente {
  id: string
  nome: string
  cognome: string
  data_nascita: DataIso
  email: string
  telefono: string
  citta: string
}

interface RigaFase {
  id: string
  ordine: number
  nome: string
  descrizione: string
  data_inizio: DataIso
  data_fine: DataIso
}

interface RigaPercorso {
  id: string
  data_inizio: DataIso
  data_fine: DataIso
  fasi: RigaFase[]
}

/** Il Paziente collegato alla sessione, con la sua Scheda anagrafica; `null` se non c'è. */
export async function pazienteCorrente(): Promise<Paziente | null> {
  // La RLS restituisce al più la riga del Paziente che ha fatto l'accesso.
  const { data, error } = await supabase.from('pazienti').select('*').maybeSingle<RigaPaziente>()
  if (error) throw new Error(`Lettura del Paziente non riuscita: ${error.message}`)
  if (!data) return null
  return {
    id: data.id,
    nome: data.nome,
    cognome: data.cognome,
    dataNascita: data.data_nascita,
    email: data.email,
    telefono: data.telefono,
    citta: data.citta,
  }
}

/** Il Percorso IPEE del Paziente con le Fasi, la Fase attuale e l'avanzamento calcolati su `oggi`. */
export async function percorsoCorrente(oggi: DataIso = oggiIso()): Promise<PercorsoIpee | null> {
  const { data, error } = await supabase
    .from('percorsi')
    .select('id, data_inizio, data_fine, fasi(id, ordine, nome, descrizione, data_inizio, data_fine)')
    .order('data_inizio', { ascending: false })
    .limit(1)
    .maybeSingle<RigaPercorso>()
  if (error) throw new Error(`Lettura del Percorso non riuscita: ${error.message}`)
  if (!data) return null

  const fasi: Fase[] = data.fasi
    .map((f) => ({
      id: f.id,
      ordine: f.ordine,
      nome: f.nome,
      descrizione: f.descrizione,
      dataInizio: f.data_inizio,
      dataFine: f.data_fine,
    }))
    .sort((a, b) => a.ordine - b.ordine)

  const percorso = { dataInizio: data.data_inizio, dataFine: data.data_fine }
  return {
    id: data.id,
    ...percorso,
    fasi,
    faseAttuale: faseAttuale(fasi, oggi),
    avanzamento: avanzamentoPercorso(percorso, oggi),
  }
}
