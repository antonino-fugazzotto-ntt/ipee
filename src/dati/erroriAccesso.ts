/** Forma minima degli errori di Supabase Auth che ci interessa distinguere. */
interface ErroreAuth {
  name?: string
  code?: string
  status?: number
  message?: string
}

/** Traduce un errore di accesso in un messaggio italiano per il Paziente. */
export function messaggioErroreAccesso(errore: ErroreAuth): string {
  if (errore.code === 'invalid_credentials' || errore.message === 'Invalid login credentials') {
    return "L'email o la password non sono corrette. Controlla i dati e riprova."
  }
  if (errore.code === 'over_request_rate_limit' || errore.status === 429) {
    return 'Troppi tentativi ravvicinati. Attendi qualche istante e riprova.'
  }
  if (errore.name === 'AuthRetryableFetchError' || errore.status === 0) {
    return 'Non riusciamo a collegarci al servizio: controlla la connessione e riprova.'
  }
  return 'Impossibile accedere in questo momento. Riprova tra poco.'
}
