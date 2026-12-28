import { createClient } from '@supabase/supabase-js'
import { annunciaFineSessione } from './fineSessione'
import { fetchConControlloSessione } from './fetchSessione'
import { fetchConTempo } from './fetchConTempo'

/**
 * Client Supabase condiviso. Conosce solo l'URL del progetto e la chiave
 * publishable (pubblica per natura). Le pagine non lo importano: passano
 * dal livello di accesso ai dati in `src/dati/`.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const chiavePubblica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !chiavePubblica) {
  throw new Error('Configurazione Supabase mancante: controlla VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
}

/** Evita di ripetere la chiusura quando più richieste in volo ricevono 401 insieme; si riarma al prossimo accesso. */
let scadenzaInCorso = false

/** La sessione è stata rifiutata dal servizio: avvisa l'interfaccia e la chiude in locale. */
export function segnalaSessioneScaduta(): void {
  if (scadenzaInCorso) return
  scadenzaInCorso = true
  annunciaFineSessione('scaduta')
  // `local`: si chiude solo questa sessione, come nell'uscita volontaria.
  void supabase.auth.signOut({ scope: 'local' }).catch(() => {})
}

/** Da chiamare dopo un accesso riuscito: una futura scadenza va di nuovo segnalata. */
export function riarmaScadenza(): void {
  scadenzaInCorso = false
}

export const supabase = createClient(url, chiavePubblica, {
  global: { fetch: fetchConControlloSessione(fetchConTempo((...argomenti) => fetch(...argomenti)), segnalaSessioneScaduta) },
})
