import { createClient } from '@supabase/supabase-js'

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

export const supabase = createClient(url, chiavePubblica)
