/** Oltre questo tempo una lettura o un accesso si considerano falliti: la pagina offre di riprovare. */
export const ATTESA_MASSIMA_MS = 15_000
/** L'Assistente aspetta Gemini fino a 25 secondi: qui serve più margine. */
export const ATTESA_ASSISTENTE_MS = 45_000

function indirizzo(richiesta: RequestInfo | URL): string {
  if (typeof richiesta === 'string') return richiesta
  return richiesta instanceof URL ? richiesta.href : richiesta.url
}

/**
 * Avvolge `fetch` con un tempo massimo: senza, una rete che non risponde lascerebbe la pagina
 * in caricamento per sempre. L'annullamento chiesto da chi chiama continua a valere.
 */
export function fetchConTempo(base: typeof fetch): typeof fetch {
  return async (richiesta, opzioni) => {
    const controllo = new AbortController()
    const annulla = () => controllo.abort()
    if (opzioni?.signal?.aborted) annulla()
    opzioni?.signal?.addEventListener('abort', annulla, { once: true })
    const attesa = indirizzo(richiesta).includes('/functions/v1/') ? ATTESA_ASSISTENTE_MS : ATTESA_MASSIMA_MS
    const timer = setTimeout(annulla, attesa)
    try {
      // Dopo le intestazioni il tempo continua a correre: anche il corpo può restare bloccato.
      // Annullare una risposta già letta non ha effetto.
      return await base(richiesta, { ...opzioni, signal: controllo.signal })
    } catch (errore) {
      clearTimeout(timer)
      throw errore
    }
  }
}
