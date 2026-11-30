import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usaAssistente } from '../../components/AssistenteLaterale'
import { ISTITUTO } from '../../config/istituto'
import { esercizio, oggiIso, statoEsercizio } from '../../dati'
import type { DettaglioEsercizio, StatoTemporale } from '../../dati'
import { dataEstesa, distanzaInGiorni, giornoSettimana } from './formati'
import '../../styles/piano.css'
import '../../styles/esercizio.css'

type Caricamento =
  | { stato: 'caricamento' }
  | { stato: 'errore' }
  | { stato: 'non-trovato' }
  | { stato: 'pronto'; dettaglio: DettaglioEsercizio }

// Stesse etichette del Piano di attività: l'Esercizio si legge allo stesso modo ovunque.
const STATO_ESERCIZIO: Record<StatoTemporale, string> = {
  passato: 'Terminato',
  'in-corso': 'Da svolgere ora',
  futuro: 'Da iniziare',
}

/** Pagina di un Esercizio: obiettivo, materiali, durata, passi numerati e Sessione collegata. */
export function PaginaEsercizio() {
  const { id = '' } = useParams()
  // Con `key` lo stato riparte da zero ad ogni Esercizio aperto.
  return <CaricaEsercizio key={id} id={id} />
}

function CaricaEsercizio({ id }: { id: string }) {
  const [caricamento, setCaricamento] = useState<Caricamento>({ stato: 'caricamento' })
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    let attivo = true
    esercizio(id)
      .then((dettaglio) => {
        if (attivo) setCaricamento(dettaglio ? { stato: 'pronto', dettaglio } : { stato: 'non-trovato' })
      })
      .catch(() => {
        if (attivo) setCaricamento({ stato: 'errore' })
      })
    return () => {
      attivo = false
    }
  }, [id, tentativo])

  const titolo = caricamento.stato === 'pronto' ? caricamento.dettaglio.esercizio.titolo : 'Esercizio'

  return (
    <div className="esercizio">
      <title>{`${titolo} · ${ISTITUTO.nome}`}</title>
      <div className="contenitore">
        <Link to="/area-riservata/piano" className="esercizio__indietro">
          <span aria-hidden="true">←</span> Piano di attività
        </Link>

        {caricamento.stato === 'caricamento' && (
          <p className="area__attesa" role="status">
            Stiamo aprendo il tuo Esercizio…
          </p>
        )}

        {caricamento.stato === 'errore' && (
          <div className="area__avviso" role="alert">
            <p>Non siamo riusciti a leggere questo Esercizio. Controlla la connessione e riprova.</p>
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

        {caricamento.stato === 'non-trovato' && <NonTrovato />}

        {caricamento.stato === 'pronto' && <Dettaglio dettaglio={caricamento.dettaglio} />}
      </div>
    </div>
  )
}

function NonTrovato() {
  return (
    <section className="esercizio__non-trovato" aria-labelledby="esercizio-non-trovato">
      <p className="esercizio__etichetta">Esercizio</p>
      <h1 id="esercizio-non-trovato" className="esercizio__titolo">
        Non troviamo questo Esercizio
      </h1>
      <p className="esercizio__intro">
        L'Esercizio che cerchi non esiste, oppure non fa parte del tuo Piano di attività. Puoi tornare al
        Piano e aprirlo da lì.
      </p>
      <Link to="/area-riservata/piano" className="pulsante pulsante--inchiostro">
        Vai al Piano di attività
      </Link>
    </section>
  )
}

function Dettaglio({ dettaglio }: { dettaglio: DettaglioEsercizio }) {
  const { esercizio: e, fase, sessione } = dettaglio
  const { apri } = usaAssistente()
  const oggi = oggiIso()
  const stato = statoEsercizio(e, oggi)
  return (
    <article className="esercizio__scheda" aria-labelledby="esercizio-titolo">
      <header className="esercizio__apertura">
        <p className="esercizio__etichetta">
          <span className="voce__segno voce__segno--esercizio" aria-hidden="true" />
          Esercizio · in autonomia
          <span className={`voce__stato esercizio__stato esercizio__stato--${stato}`}>
            {STATO_ESERCIZIO[stato]}
          </span>
        </p>
        <h1 id="esercizio-titolo" className="esercizio__titolo">
          {e.titolo}
        </h1>
      </header>

      <div className="esercizio__corpo">
        <div className="esercizio__testo">
          <section aria-labelledby="esercizio-obiettivo">
            <h2 id="esercizio-obiettivo" className="esercizio__sezione">
              Obiettivo
            </h2>
            <p className="esercizio__paragrafo">{e.obiettivo}</p>
          </section>

          <section aria-labelledby="esercizio-materiali">
            <h2 id="esercizio-materiali" className="esercizio__sezione">
              Materiali
            </h2>
            <p className="esercizio__paragrafo">{e.materiali}</p>
          </section>

          <section aria-labelledby="esercizio-passi">
            <h2 id="esercizio-passi" className="esercizio__sezione">
              Passo dopo passo
            </h2>
            <ol className="esercizio__passi">
              {e.istruzioni.map((passo, i) => (
                <li key={i} className="esercizio__passo">
                  {passo}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="esercizio__fianco" aria-label="Dettagli dell'Esercizio">
          <button
            type="button"
            className="pulsante pulsante--terracotta esercizio__chiedi"
            onClick={() => apri({ esercizio: { id: e.id, titolo: e.titolo } })}
          >
            Chiedi all'Assistente
          </button>
          <dl className="esercizio__dettagli">
            <div>
              <dt>Scadenza</dt>
              <dd>
                {dataEstesa(e.scadenza)}
                {stato === 'in-corso' && ` (${distanzaInGiorni(e.scadenza, oggi)})`}
              </dd>
            </div>
            <div>
              <dt>Durata stimata</dt>
              <dd>{e.durataMinuti} minuti</dd>
            </div>
            <div>
              <dt>Tecnica espressiva</dt>
              <dd>{e.tecnica.nome}</dd>
            </div>
            <div>
              <dt>Fase</dt>
              <dd>
                Fase {fase.ordine} · {fase.nome}
              </dd>
            </div>
            <div>
              <dt>Assegnato il</dt>
              <dd>{dataEstesa(e.assegnatoIl)}</dd>
            </div>
          </dl>

          {sessione && (
            <section className="esercizio__sessione" aria-labelledby="esercizio-sessione">
              <h2 id="esercizio-sessione" className="esercizio__sezione esercizio__sezione--piccola">
                Nasce dalla Sessione
              </h2>
              <p className="esercizio__sessione-titolo">{sessione.titolo}</p>
              <p className="esercizio__sessione-data">{giornoSettimana(sessione.inizio)}</p>
              <Link to="/area-riservata/piano" className="esercizio__sessione-link">
                Vedi la Sessione nel Piano di attività
              </Link>
            </section>
          )}
        </aside>
      </div>
    </article>
  )
}
