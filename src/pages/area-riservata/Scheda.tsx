import { useEffect, useState } from 'react'
import { ISTITUTO } from '../../config/istituto'
import { schedaAnagrafica } from '../../dati'
import type { SchedaAnagrafica } from '../../dati'
import { dataEstesa } from './formati'
import '../../styles/esercizio.css'

type Caricamento =
  | { stato: 'caricamento' }
  | { stato: 'errore' }
  | { stato: 'pronto'; scheda: SchedaAnagrafica | null }

/** Scheda anagrafica del Paziente, in sola lettura: le modifiche si chiedono all'Istituto. */
export function Scheda() {
  const [caricamento, setCaricamento] = useState<Caricamento>({ stato: 'caricamento' })
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    let attivo = true
    schedaAnagrafica()
      .then((scheda) => {
        if (attivo) setCaricamento({ stato: 'pronto', scheda })
      })
      .catch(() => {
        if (attivo) setCaricamento({ stato: 'errore' })
      })
    return () => {
      attivo = false
    }
  }, [tentativo])

  return (
    <div className="scheda">
      <title>{`Scheda anagrafica · ${ISTITUTO.nome}`}</title>
      <div className="contenitore">
        <header className="scheda__apertura">
          <p className="esercizio__etichetta">Area riservata</p>
          <h1 className="esercizio__titolo">La tua Scheda anagrafica</h1>
          <p className="esercizio__intro">
            I dati che l'Istituto ha di te. Puoi consultarli qui, ma non modificarli.
          </p>
        </header>

        {caricamento.stato === 'caricamento' && (
          <p className="area__attesa" role="status">
            Stiamo aprendo la tua Scheda anagrafica…
          </p>
        )}

        {caricamento.stato === 'errore' && (
          <div className="area__avviso" role="alert">
            <p>Non siamo riusciti a leggere la tua Scheda anagrafica. Controlla la connessione e riprova.</p>
            <button
              type="button"
              className="pulsante pulsante--inchiostro"
              onClick={() => {
                setCaricamento({ stato: 'caricamento' })
                setTentativo((n) => n + 1)
              }}
            >
              Riprova
            </button>
          </div>
        )}

        {caricamento.stato === 'pronto' &&
          (caricamento.scheda ? (
            <DatiScheda scheda={caricamento.scheda} />
          ) : (
            <p className="esercizio__intro">
              Non troviamo una Scheda anagrafica collegata al tuo accesso. Scrivi all'Istituto: i recapiti
              sono qui sotto.
            </p>
          ))}

        <NotaModifiche />
      </div>
    </div>
  )
}

function DatiScheda({ scheda }: { scheda: SchedaAnagrafica }) {
  const { paziente, dataInizioPercorso, operatore } = scheda
  return (
    <div className="scheda__gruppi">
      <section aria-labelledby="scheda-persona" className="scheda__gruppo">
        <h2 id="scheda-persona" className="esercizio__sezione">
          Dati personali
        </h2>
        <dl className="scheda__dati">
          <div>
            <dt>Nome</dt>
            <dd>{paziente.nome}</dd>
          </div>
          <div>
            <dt>Cognome</dt>
            <dd>{paziente.cognome}</dd>
          </div>
          <div>
            <dt>Data di nascita</dt>
            <dd>{dataEstesa(paziente.dataNascita)}</dd>
          </div>
          <div>
            <dt>Città</dt>
            <dd>{paziente.citta}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="scheda-contatti" className="scheda__gruppo">
        <h2 id="scheda-contatti" className="esercizio__sezione">
          Contatti
        </h2>
        <dl className="scheda__dati">
          <div>
            <dt>Email</dt>
            <dd>{paziente.email}</dd>
          </div>
          <div>
            <dt>Telefono</dt>
            <dd>{paziente.telefono}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="scheda-percorso" className="scheda__gruppo">
        <h2 id="scheda-percorso" className="esercizio__sezione">
          Il tuo Percorso IPEE
        </h2>
        <dl className="scheda__dati">
          <div>
            <dt>Inizio del Percorso</dt>
            <dd>{dataInizioPercorso ? dataEstesa(dataInizioPercorso) : 'Non ancora fissato'}</dd>
          </div>
          <div>
            <dt>Operatore di riferimento</dt>
            <dd>
              {operatore ? (
                <>
                  {operatore.nome}
                  <span className="scheda__ruolo">{operatore.ruolo}</span>
                </>
              ) : (
                'Non ancora assegnato'
              )}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}

function NotaModifiche() {
  const { email, telefono, orari } = ISTITUTO.contatti
  return (
    <aside className="scheda__nota" aria-labelledby="scheda-nota">
      <h2 id="scheda-nota" className="esercizio__sezione esercizio__sezione--piccola">
        Qualcosa non è corretto?
      </h2>
      <p>Per correggere i tuoi dati rivolgiti alla segreteria dell'Istituto.</p>
      <ul className="elenco-nudo scheda__recapiti">
        <li>
          <a href={`mailto:${email}`}>{email}</a>
        </li>
        <li>
          <a href={`tel:${telefono.replace(/\s/g, '')}`}>{telefono}</a>
        </li>
        <li>{orari}</li>
      </ul>
    </aside>
  )
}
