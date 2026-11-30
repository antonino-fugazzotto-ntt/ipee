import { messaggioErroreAccesso } from './erroriAccesso'
import { supabase } from './supabase'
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
    return { ok: true, sessione: inSessioneAccesso(data.session)! }
  } catch (errore) {
    return { ok: false, messaggio: messaggioErroreAccesso(errore as Error) }
  }
}

export async function esci(): Promise<void> {
  // `local`: chiude solo questa sessione. Con il default (`global`) l'uscita di
  // un visitatore revocherebbe le sessioni di chiunque usi lo stesso account demo.
  await supabase.auth.signOut({ scope: 'local' })
}

/** La sessione salvata (sopravvive al refresh), o `null` se non c'è accesso. */
export async function sessioneCorrente(): Promise<SessioneAccesso | null> {
  const { data } = await supabase.auth.getSession()
  return inSessioneAccesso(data.session)
}

/** Avvisa a ogni accesso, uscita o scadenza della sessione. Restituisce la funzione per disiscriversi. */
export function onCambioSessione(ascolta: (sessione: SessioneAccesso | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessione) => {
    ascolta(inSessioneAccesso(sessione))
  })
  return () => data.subscription.unsubscribe()
}
