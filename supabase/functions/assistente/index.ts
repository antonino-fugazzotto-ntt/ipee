/**
 * Edge Function `assistente`: adattatore sottile tra HTTP e il gestore in
 * `_shared/assistente/`. Verifica il login, crea il client Supabase con il JWT del
 * chiamante (così la RLS vale anche per l'Assistente) e chiama Gemini con il secret
 * `GEMINI_API_KEY`. Il modello si sceglie con `GEMINI_MODEL`.
 *
 * Il gateway non verifica il JWT (`verify_jwt = false` in config): altrimenti la
 * richiesta CORS di preflight, che non porta credenziali, verrebbe respinta. La
 * verifica è qui sotto, con `auth.getUser()`.
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import { creaClienteGemini } from '../_shared/assistente/clienteGemini.ts'
import { gestisciMessaggio } from '../_shared/assistente/gestore.ts'
import { creaRepositorioSupabase } from '../_shared/assistente/repositorioSupabase.ts'
import { ErroreRichiesta } from '../_shared/assistente/tipi.ts'

const ORIGINI_CONSENTITE = new Set([
  'https://antonino-fugazzotto-ntt.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
])

function intestazioniCors(richiesta: Request): Record<string, string> {
  const origine = richiesta.headers.get('Origin') ?? ''
  return {
    'Access-Control-Allow-Origin': ORIGINI_CONSENTITE.has(origine) ? origine : 'https://antonino-fugazzotto-ntt.github.io',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function json(richiesta: Request, corpo: unknown, stato = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status: stato,
    headers: { ...intestazioniCors(richiesta), 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (richiesta) => {
  if (richiesta.method === 'OPTIONS') return new Response(null, { status: 204, headers: intestazioniCors(richiesta) })
  if (richiesta.method !== 'POST') return json(richiesta, { errore: 'Metodo non consentito.' }, 405)

  const autorizzazione = richiesta.headers.get('Authorization') ?? ''
  if (!autorizzazione.startsWith('Bearer ')) return json(richiesta, { errore: 'Accesso richiesto.' }, 401)

  // Client con il JWT del chiamante: ogni lettura e scrittura passa dalla RLS.
  // Nei progetti con le nuove chiavi `SUPABASE_ANON_KEY` può mancare: si usa la
  // chiave publishable che il client invia nell'header `apikey`.
  const chiavePubblica = Deno.env.get('SUPABASE_ANON_KEY') || richiesta.headers.get('apikey') || ''
  const client = createClient(Deno.env.get('SUPABASE_URL')!, chiavePubblica, {
    global: { headers: { Authorization: autorizzazione } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: utente, error: erroreUtente } = await client.auth.getUser(autorizzazione.slice('Bearer '.length))
  if (erroreUtente || !utente.user) return json(richiesta, { errore: 'Accesso richiesto.' }, 401)

  let corpo: { testo?: unknown; conversazioneId?: unknown; esercizioId?: unknown }
  try {
    corpo = await richiesta.json()
  } catch {
    return json(richiesta, { errore: 'Richiesta non valida.' }, 400)
  }
  if (typeof corpo.testo !== 'string') return json(richiesta, { errore: 'Richiesta non valida.' }, 400)
  const opzionale = (valore: unknown) => (typeof valore === 'string' && valore !== '' ? valore : null)

  try {
    const repository = creaRepositorioSupabase(client)
    // Scheda anagrafica minima: solo id e nome, letti con la RLS del chiamante.
    const { data: paziente, error: errorePaziente } = await client.from('pazienti').select('id, nome').maybeSingle()
    if (errorePaziente) throw new Error(`Lettura del Paziente non riuscita: ${errorePaziente.message}`)
    if (!paziente) return json(richiesta, { errore: 'Nessun Paziente collegato a questo accesso.' }, 403)

    const esito = await gestisciMessaggio(
      {
        paziente: { id: paziente.id, nome: paziente.nome },
        testo: corpo.testo,
        conversazioneId: opzionale(corpo.conversazioneId),
        esercizioId: opzionale(corpo.esercizioId),
      },
      {
        repository,
        gemini: creaClienteGemini({
          chiaveApi: Deno.env.get('GEMINI_API_KEY'),
          modello: Deno.env.get('GEMINI_MODEL'),
        }),
      },
    )
    return json(richiesta, esito)
  } catch (errore) {
    if (errore instanceof ErroreRichiesta) return json(richiesta, { errore: errore.message }, errore.stato)
    console.error('Assistente: errore inatteso', errore)
    return json(richiesta, { errore: 'Errore interno.' }, 500)
  }
})
