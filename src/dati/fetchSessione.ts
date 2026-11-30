/** Percorsi del progetto che richiedono la sessione del Paziente: dati (REST) e Assistente (Edge Function). */
const PERCORSI_CON_SESSIONE = ['/rest/v1/', '/functions/v1/']

function indirizzo(richiesta: RequestInfo | URL): string {
  if (typeof richiesta === 'string') return richiesta
  if (richiesta instanceof URL) return richiesta.href
  return richiesta.url
}

/**
 * Avvolge `fetch` del client: se una lettura o l'Assistente rispondono 401 la sessione non
 * è più valida, e `allaScadenza` lo segnala in un solo punto invece che in ogni pagina.
 * Le chiamate di autenticazione sono escluse: lì un 401 è un errore di login, non una scadenza.
 * Il 403 non conta: è un permesso negato, non una sessione scaduta.
 */
export function fetchConControlloSessione(base: typeof fetch, allaScadenza: () => void): typeof fetch {
  return async (richiesta, opzioni) => {
    const risposta = await base(richiesta, opzioni)
    if (risposta.status === 401 && PERCORSI_CON_SESSIONE.some((p) => indirizzo(richiesta).includes(p))) {
      allaScadenza()
    }
    return risposta
  }
}
