import { messaggioErroreAccesso } from './erroriAccesso'
import { annunciaFineSessione } from './fineSessione'
import { riarmaScadenza, segnalaSessioneScaduta, supabase } from './supabase'
import type { SessioneAccesso } from './tipi'

type SessioneSupabase = { user: { id: string; email?: string } } | null

function inSessioneAccesso(sessione: SessioneSupabase): SessioneAccesso | null {
  if (!sessione) return null
  return { userId: sessione.user.id, email: sessione.user.email ?? '' }
}

/** Esito dell'accesso: o la sessione, o un messaggio d'errore già in italiano. */
export type EsitoAccesso = { ok: true; sessione: SessioneAccesso } | { ok: false; messaggio: string }

export async function accedi(email: string, password: string): Promise<EsitoAccesso> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) return { ok: false, messaggio: messaggioErroreAccesso(error) }
    riarmaScadenza()
    return { ok: true, sessione: inSessioneAccesso(data.session)! }
  } catch (errore) {
    return { ok: false, messaggio: messaggioErroreAccesso(errore as Error) }
  }
}

export async function esci(): Promise<void> {
  // Prima si annuncia che è un'uscita voluta: così l'interfaccia porta alla Home e non al login.
  annunciaFineSessione('uscita')
  // `local`: chiude solo questa sessione. Con il default (`global`) l'uscita di
  // un visitatore revocherebbe le sessioni di chiunque usi lo stesso account demo.
  await supabase.auth.signOut({ scope: 'local' })
}

/** Codici con cui Supabase Auth dice che la sessione salvata non esiste più o è stata revocata. */
const CODICI_SESSIONE_NON_VALIDA = new Set([
  'session_not_found',
  'session_expired',
  'refresh_token_not_found',
  'refresh_token_already_used',
  'bad_jwt',
  'user_not_found',
])

function sessioneRifiutata(errore: { name?: string; code?: string; status?: number }): boolean {
  if (errore.name === 'AuthSessionMissingError') return true
  if (errore.code && CODICI_SESSIONE_NON_VALIDA.has(errore.code)) return true
  return errore.status === 401 || errore.status === 403
}

/**
 * La sessione salvata (sopravvive al refresh), o `null` se non c'è accesso.
 * `getSession()` restituisce quanto è in memoria senza verificarlo: con una sessione presente
 * si chiede una volta `getUser()`, che interroga il servizio. Se la rifiuta (revocata, utente
 * rimosso) la sessione è scaduta; un errore di rete invece non toglie l'accesso.
 */
export async function sessioneCorrente(): Promise<SessioneAccesso | null> {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return null
  const { error } = await supabase.auth.getUser()
  if (error && sessioneRifiutata(error)) {
    segnalaSessioneScaduta()
    return null
  }
  return inSessioneAccesso(data.session)
}

/** Avvisa a ogni accesso, uscita o scadenza della sessione. Restituisce la funzione per disiscriversi. */
export function onCambioSessione(ascolta: (sessione: SessioneAccesso | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessione) => {
    ascolta(inSessioneAccesso(sessione))
  })
  return () => data.subscription.unsubscribe()
}
