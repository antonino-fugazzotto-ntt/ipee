import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { EmailIstituto, TelefonoIstituto, hrefTelefono } from '../../components/Recapiti'
import { Simbolo } from '../../components/Simbolo'
import { usaSessione } from '../../components/Sessione'
import { NUMERO_EMERGENZA, TELEFONO_AMICO } from '../../config/emergenza'
import { ISTITUTO } from '../../config/istituto'
import { CREDENZIALI_DEMO, MESSAGGIO_SESSIONE_SCADUTA, accedi } from '../../dati'

interface StatoNavigazione {
  da?: string
  /** Si arriva qui perché la sessione è scaduta o è stata revocata. */
  scaduta?: boolean
}

/** Accesso del Paziente. Nessuna registrazione: gli account li crea l'Istituto. */
export function Accesso() {
  const sessione = usaSessione()
  const posizione = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errore, setErrore] = useState<string | null>(null)
  const [invio, setInvio] = useState(false)
  const [mancanti, setMancanti] = useState({ email: false, password: false })
  const campoEmail = useRef<HTMLInputElement>(null)
  const campoPassword = useRef<HTMLInputElement>(null)

  const stato = posizione.state as StatoNavigazione | null

  if (sessione.stato === 'autenticato') {
    const destinazione = stato?.da ?? '/area-riservata'
    return <Navigate to={destinazione} replace />
  }

  async function alInvio(evento: FormEvent) {
    evento.preventDefault()
    if (invio) return
    const vuoti = { email: !email.trim(), password: !password }
    setMancanti(vuoti)
    if (vuoti.email || vuoti.password) {
      setErrore(
        vuoti.email && vuoti.password
          ? "Inserisci l'email e la password per entrare."
          : vuoti.email
            ? "Inserisci l'email per entrare."
            : 'Inserisci la password per entrare.',
      )
      ;(vuoti.email ? campoEmail : campoPassword).current?.focus()
      return
    }
    setErrore(null)
    setInvio(true)
    const esito = await accedi(email, password)
    setInvio(false)
    // In caso di successo la sessione cambia e la pagina rimanda da sola all'Area riservata.
    if (!esito.ok) setErrore(esito.messaggio)
  }

  return (
    <div className="accesso">
      <title>{`Accesso all'Area riservata · ${ISTITUTO.nome}`}</title>
      <div className="contenitore accesso__corpo">
        <div className="accesso__principale">
          <h1 className="pagina__titolo">Accesso all'Area riservata</h1>
          <p className="pagina__intro">
            Entra con l'email e la password che l'Istituto ti ha consegnato. La registrazione dal sito non è
            prevista: i profili li crea l'Équipe al momento dell'iscrizione.
          </p>

          {stato?.scaduta && (
            <p className="modulo__errore accesso__scaduta" role="alert">
              {MESSAGGIO_SESSIONE_SCADUTA}
            </p>
          )}
          {/* La sessione può scadere proprio mentre si chiede aiuto all'Assistente: i numeri restano in vista. */}
          {stato?.scaduta && (
            <p className="accesso__urgenza">
              Se hai bisogno di aiuto subito, chiama il <a href={hrefTelefono(NUMERO_EMERGENZA)}>{NUMERO_EMERGENZA}</a> o{' '}
              {TELEFONO_AMICO.nome}, <a href={hrefTelefono(TELEFONO_AMICO.numero)}>{TELEFONO_AMICO.numero}</a>.
            </p>
          )}

          <form className="modulo" onSubmit={alInvio} noValidate>
            <div className="modulo__campo">
              <label htmlFor="accesso-email">Email</label>
              <input
                ref={campoEmail}
                id="accesso-email"
                aria-invalid={mancanti.email || undefined}
                type="email"
                name="email"
                autoComplete="username"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setMancanti((m) => ({ ...m, email: false }))
                }}
                aria-describedby={errore ? 'accesso-errore' : undefined}
                required
              />
            </div>
            <div className="modulo__campo">
              <label htmlFor="accesso-password">Password</label>
              <input
                ref={campoPassword}
                id="accesso-password"
                aria-invalid={mancanti.password || undefined}
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setMancanti((m) => ({ ...m, password: false }))
                }}
                aria-describedby={errore ? 'accesso-errore' : undefined}
                required
              />
            </div>
            {errore && (
              <p id="accesso-errore" className="modulo__errore" role="alert">
                {errore}
              </p>
            )}
            <button type="submit" className="pulsante pulsante--terracotta" disabled={invio}>
              {invio ? 'Accesso in corso…' : 'Entra'}
            </button>
          </form>

          <p className="accesso__aiuto">
            Hai dimenticato la password o non riesci a entrare? Chiama la segreteria al <TelefonoIstituto /> o
            scrivi a <EmailIstituto />. {ISTITUTO.contatti.orari}.
          </p>
        </div>

        <aside className="demo" aria-labelledby="demo-titolo">
          <Simbolo className="demo__simbolo" />
          <h2 id="demo-titolo" className="demo__titolo">
            Credenziali demo
          </h2>
          <p className="demo__nota">
            Questo sito è un prototipo: i Pazienti qui sotto sono fittizi. Scegline uno per provare l'Area
            riservata.
          </p>
          <ul className="elenco-nudo demo__elenco">
            {CREDENZIALI_DEMO.map((c) => (
              <li key={c.email} className="demo__voce">
                <p className="demo__nome">{c.nome}</p>
                <p className="demo__situazione">{c.situazione}</p>
                <dl className="demo__dati">
                  <dt>Email</dt>
                  <dd>
                    <code>{c.email}</code>
                  </dd>
                  <dt>Password</dt>
                  <dd>
                    <code>{c.password}</code>
                  </dd>
                </dl>
                <button
                  type="button"
                  className="collegamento demo__usa"
                  onClick={() => {
                    setEmail(c.email)
                    setPassword(c.password)
                    setErrore(null)
                    setMancanti({ email: false, password: false })
                  }}
                >
                  Compila il modulo con {c.nome.split(' ')[0]}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
