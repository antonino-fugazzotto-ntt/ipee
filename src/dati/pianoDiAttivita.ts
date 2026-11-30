import { ordinaVoci } from './piano'
import { supabase } from './supabase'
import type {
  DataIso,
  Esercizio,
  FasePiano,
  Modalita,
  OperatoreSessione,
  PianoDiAttivita,
  Sessione,
  TecnicaEspressiva,
} from './tipi'

interface RigaSessione {
  id: string
  inizio: string
  durata_minuti: number
  luogo: string
  modalita: Modalita
  titolo: string
  descrizione: string
  operatore: OperatoreSessione
  tecnica: TecnicaEspressiva
}

interface RigaEsercizio {
  id: string
  sessione_id: string | null
  titolo: string
  obiettivo: string
  materiali: string
  durata_minuti: number
  istruzioni: string[]
  assegnato_il: DataIso
  scadenza: DataIso
  tecnica: TecnicaEspressiva
}

interface RigaFase {
  id: string
  ordine: number
  nome: string
  descrizione: string
  data_inizio: DataIso
  data_fine: DataIso
  sessioni: RigaSessione[]
  esercizi: RigaEsercizio[]
}

const OPERATORE = 'operatore:operatori(id, nome, ruolo)'
const TECNICA = 'tecnica:tecniche_espressive(id, nome)'

/**
 * Il Piano di attività del Paziente: le Fasi del Percorso più recente, ciascuna con le
 * proprie Sessioni ed Esercizi in un'unica sequenza ordinata nel tempo.
 */
export async function pianoDiAttivita(): Promise<PianoDiAttivita> {
  // La RLS limita già le righe al Paziente che ha fatto l'accesso; si prende il Percorso più recente.
  const { data: percorso, error: errorePercorso } = await supabase
    .from('percorsi')
    .select('id')
    .order('data_inizio', { ascending: false })
    .limit(1)
    .maybeSingle<{ id: string }>()
  if (errorePercorso) throw new Error(`Lettura del Percorso non riuscita: ${errorePercorso.message}`)
  if (!percorso) return { fasi: [] }

  const { data, error } = await supabase
    .from('fasi')
    .select(
      `id, ordine, nome, descrizione, data_inizio, data_fine,
       sessioni(id, inizio, durata_minuti, luogo, modalita, titolo, descrizione, ${OPERATORE}, ${TECNICA}),
       esercizi(id, sessione_id, titolo, obiettivo, materiali, durata_minuti, istruzioni, assegnato_il, scadenza, ${TECNICA})`,
    )
    .eq('percorso_id', percorso.id)
    .order('ordine')
    .returns<RigaFase[]>()
  if (error) throw new Error(`Lettura del Piano di attività non riuscita: ${error.message}`)

  const fasi: FasePiano[] = (data ?? []).map((riga) => {
    const sessioni: Sessione[] = riga.sessioni.map((s) => ({
      id: s.id,
      faseId: riga.id,
      inizio: s.inizio,
      durataMinuti: s.durata_minuti,
      luogo: s.luogo,
      operatore: s.operatore,
      tecnica: s.tecnica,
      modalita: s.modalita,
      titolo: s.titolo,
      descrizione: s.descrizione,
    }))
    const esercizi: Esercizio[] = riga.esercizi.map((e) => ({
      id: e.id,
      faseId: riga.id,
      sessioneId: e.sessione_id,
      titolo: e.titolo,
      obiettivo: e.obiettivo,
      materiali: e.materiali,
      durataMinuti: e.durata_minuti,
      istruzioni: e.istruzioni,
      tecnica: e.tecnica,
      assegnatoIl: e.assegnato_il,
      scadenza: e.scadenza,
    }))
    return {
      id: riga.id,
      ordine: riga.ordine,
      nome: riga.nome,
      descrizione: riga.descrizione,
      dataInizio: riga.data_inizio,
      dataFine: riga.data_fine,
      voci: ordinaVoci(sessioni, esercizi),
    }
  })
  return { fasi }
}
