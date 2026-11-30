import type { EsercizioPiano, MessaggioStorico, PianoPrompt, RepositoryAssistente, SessionePiano } from './tipi.ts'

/**
 * Client Supabase visto come struttura minima: così il modulo non importa nulla
 * (né npm né Deno). Va creato con il JWT del chiamante, quindi la RLS vale anche qui.
 */
// deno-lint-ignore no-explicit-any
export interface ClienteDati { from(tabella: string): any }

interface RigaSessione {
  titolo: string
  inizio: string
  durata_minuti: number
  luogo: string
  modalita: 'individuale' | 'gruppo'
  descrizione: string
  operatore: { nome: string; ruolo: string }
  tecnica: { nome: string }
}

interface RigaEsercizio {
  id: string
  titolo: string
  obiettivo: string
  materiali: string
  durata_minuti: number
  istruzioni: string[]
  assegnato_il: string
  scadenza: string
  tecnica: { nome: string }
}

export interface RigaFase {
  ordine: number
  nome: string
  descrizione: string
  data_inizio: string
  data_fine: string
  sessioni: RigaSessione[]
  esercizi: RigaEsercizio[]
}

const OPERATORE = 'operatore:operatori(nome, ruolo)'
const TECNICA = 'tecnica:tecniche_espressive(nome)'

/** Dalle righe del database al Piano nella forma del prompt. */
export function mappaPiano(righe: RigaFase[]): PianoPrompt {
  return {
    fasi: righe.map((f) => ({
      ordine: f.ordine,
      nome: f.nome,
      descrizione: f.descrizione,
      dataInizio: f.data_inizio,
      dataFine: f.data_fine,
      sessioni: f.sessioni.map(
        (s): SessionePiano => ({
          titolo: s.titolo,
          inizio: s.inizio,
          durataMinuti: s.durata_minuti,
          luogo: s.luogo,
          operatore: s.operatore,
          tecnica: s.tecnica.nome,
          modalita: s.modalita,
          descrizione: s.descrizione,
        }),
      ),
      esercizi: f.esercizi.map(
        (e): EsercizioPiano => ({
          id: e.id,
          titolo: e.titolo,
          obiettivo: e.obiettivo,
          materiali: e.materiali,
          durataMinuti: e.durata_minuti,
          istruzioni: e.istruzioni,
          tecnica: e.tecnica.nome,
          assegnatoIl: e.assegnato_il,
          scadenza: e.scadenza,
        }),
      ),
    })),
  }
}

function controlla<T>(esito: { data: T; error: { message: string } | null }, contesto: string): T {
  if (esito.error) throw new Error(`${contesto}: ${esito.error.message}`)
  return esito.data
}

/** Repository dell'Assistente sopra un client Supabase che lavora con il JWT del Paziente. */
export function creaRepositorioSupabase(client: ClienteDati): RepositoryAssistente {
  return {
    async piano() {
      const percorso = controlla<{ id: string } | null>(
        await client.from('percorsi').select('id').order('data_inizio', { ascending: false }).limit(1).maybeSingle(),
        'Lettura del Percorso non riuscita',
      )
      if (!percorso) return { fasi: [] }
      const righe = controlla<RigaFase[] | null>(
        await client
          .from('fasi')
          .select(
            `ordine, nome, descrizione, data_inizio, data_fine,
             sessioni(titolo, inizio, durata_minuti, luogo, modalita, descrizione, ${OPERATORE}, ${TECNICA}),
             esercizi(id, titolo, obiettivo, materiali, durata_minuti, istruzioni, assegnato_il, scadenza, ${TECNICA})`,
          )
          .eq('percorso_id', percorso.id)
          .order('ordine'),
        'Lettura del Piano di attività non riuscita',
      )
      return mappaPiano(righe ?? [])
    },

    async conversazione(id) {
      // La RLS nasconde le Conversazioni degli altri: per il chiamante non esistono.
      const { data, error } = await client.from('conversazioni').select('id').eq('id', id).maybeSingle()
      if (error) {
        // Un id malformato (non uuid) è una richiesta sbagliata, non un guasto.
        return null
      }
      return (data as { id: string } | null) ?? null
    },

    async messaggiRecenti(conversazioneId, limite) {
      const righe = controlla<{ ruolo: MessaggioStorico['ruolo']; testo: string }[] | null>(
        await client
          .from('messaggi')
          .select('ruolo, testo')
          .eq('conversazione_id', conversazioneId)
          .order('creato_il', { ascending: false })
          .limit(limite),
        'Lettura dei Messaggi non riuscita',
      )
      return (righe ?? []).reverse().map((r) => ({ ruolo: r.ruolo, testo: r.testo }))
    },

    async creaConversazione(pazienteId, titolo) {
      const riga = controlla<{ id: string }>(
        await client.from('conversazioni').insert({ paziente_id: pazienteId, titolo }).select('id').single(),
        'Creazione della Conversazione non riuscita',
      )
      return riga.id
    },

    async salvaMessaggio({ conversazioneId, ruolo, testo, rispostaDiSicurezza }) {
      const { error } = await client.from('messaggi').insert({
        conversazione_id: conversazioneId,
        ruolo,
        testo,
        risposta_di_sicurezza: rispostaDiSicurezza,
      })
      if (error) throw new Error(`Salvataggio del Messaggio non riuscito: ${error.message}`)
    },
  }
}
