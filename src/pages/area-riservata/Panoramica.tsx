import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ISTITUTO } from '../../config/istituto'
import {
  eserciziDelPiano,
  esercizioInCorso,
  giornoSessione,
  oggiIso,
  pazienteCorrente,
  percorsoCorrente,
  pianoDiAttivita,
  prossimaSessione,
  sessioniDelPiano,
  statoSessione,
} from '../../dati'
import type { Esercizio, PianoDiAttivita, Paziente, PercorsoIpee, Sessione } from '../../dati'
import {
  dataEstesa,
  distanzaInGiorni,
  etichettaModalita,
  fasciaOraria,
  giornoMese,
  giornoSettimana,
} from './formati'
import '../../styles/piano.css'

type Caricamento =
  | { stato: 'caricamento' }
  | { stato: 'errore' }
  | { stato: 'pronto'; paziente: Paziente | null; percorso: PercorsoIpee | null; piano: PianoDiAttivita }

/** Panoramica: saluto, prossima Sessione ed Esercizio in corso, Fase attuale e avanzamento nel Percorso IPEE. */
export function Panoramica() {
  const [caricamento, setCaricamento] = useState<Caricamento>({ stato: 'caricamento' })
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    let attivo = true
    Promise.all([pazienteCorrente(), percorsoCorrente(), pianoDiAttivita()])
      .then(([paziente, percorso, piano]) => {
        if (attivo) setCaricamento({ stato: 'pronto', paziente, percorso, piano })
      })
      .catch(() => {
        if (attivo) setCaricamento({ stato: 'errore' })
      })
    return () => {
      attivo = false
    }
  }, [tentativo])

  return (
    <div className="panoramica">
      <title>{`Panoramica · ${ISTITUTO.nome}`}</title>
      <div className="contenitore">
        {caricamento.stato === 'caricamento' && (
          <p className="area__attesa" role="status">
            Stiamo preparando la tua Panoramica…
          </p>
        )}

        {caricamento.stato === 'errore' && (
          <div className="area__avviso" role="alert">
            <p>Non siamo riusciti a leggere i tuoi dati. Controlla la connessione e riprova.</p>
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

        {caricamento.stato === 'pronto' && (
          <Contenuto paziente={caricamento.paziente} percorso={caricamento.percorso} piano={caricamento.piano} />
        )}
      </div>
    </div>
  )
}

function Contenuto({
  paziente,
  percorso,
  piano,
}: {
  paziente: Paziente | null
  percorso: PercorsoIpee | null
  piano: PianoDiAttivita
}) {
  return (
    <>
      <header className="panoramica__apertura">
        <p className="panoramica__etichetta">Area riservata</p>
        <h1 className="panoramica__titolo">
          {paziente ? `Ci fa piacere rivederti, ${paziente.nome}.` : 'Ci fa piacere rivederti.'}
        </h1>
      </header>

      {!percorso ? (
        <p className="panoramica__vuoto">
          Non risulta ancora un Percorso IPEE assegnato al tuo profilo. Se pensi sia un errore, scrivi
          all'Istituto: trovi i recapiti nella pagina <Link to="/contatti">Contatti</Link>.
        </p>
      ) : (
        <PercorsoInCorso percorso={percorso} piano={piano} />
      )}
    </>
  )
}

function PercorsoInCorso({ percorso, piano }: { percorso: PercorsoIpee; piano: PianoDiAttivita }) {
  const { faseAttuale, avanzamento, fasi } = percorso
  const prossima = faseAttuale === null ? fasi[0] : null

  return (
    <div className="panoramica__corpo">
      <ProssimiAppuntamenti piano={piano} />

      <section className="fase-attuale" aria-labelledby="fase-titolo">
        {faseAttuale ? (
          <>
            <p className="panoramica__etichetta">
              Fase attuale · {faseAttuale.ordine} di {fasi.length}
            </p>
            <h2 id="fase-titolo" className="fase-attuale__nome">
              {faseAttuale.nome}
            </h2>
            <p className="fase-attuale__descrizione">{faseAttuale.descrizione}</p>
            <p className="fase-attuale__date">
              Dal {giornoMese(faseAttuale.dataInizio)} al {giornoMese(faseAttuale.dataFine)}
            </p>
          </>
        ) : (
          <>
            <p className="panoramica__etichetta">Percorso IPEE</p>
            <h2 id="fase-titolo" className="fase-attuale__nome">
              Si parte presto
            </h2>
            <p className="fase-attuale__descrizione">
              Il tuo Percorso inizia il {dataEstesa(percorso.dataInizio)}
              {prossima ? `, con la Fase ${prossima.nome}.` : '.'}
            </p>
          </>
        )}
      </section>

      <section className="avanzamento" aria-labelledby="avanzamento-titolo">
        <h2 id="avanzamento-titolo" className="panoramica__etichetta">
          Avanzamento nel Percorso
        </h2>
        <Semicerchio percentuale={avanzamento.percentuale} />
        <p className="avanzamento__testo">
          {avanzamento.stato === 'non-iniziato' && 'Il Percorso non è ancora iniziato.'}
          {avanzamento.stato === 'in-corso' &&
            `Giorno ${avanzamento.giornoCorrente} di ${avanzamento.giorniTotali}`}
          {avanzamento.stato === 'concluso' && 'Percorso concluso.'}
        </p>
        <p className="avanzamento__date">
          {giornoMese(percorso.dataInizio)} – {dataEstesa(percorso.dataFine)}
        </p>
      </section>

      <section className="percorso-fasi" aria-labelledby="percorso-fasi-titolo">
        <h2 id="percorso-fasi-titolo" className="panoramica__etichetta">
          Le Fasi del tuo Percorso
        </h2>
        <ol className="elenco-nudo percorso-fasi__elenco">
          {fasi.map((fase) => {
            const corrente = faseAttuale?.id === fase.id && avanzamento.stato !== 'concluso'
            const passata = faseAttuale !== null && fase.ordine < faseAttuale.ordine
            const stato = avanzamento.stato === 'concluso' || passata ? 'passata' : corrente ? 'corrente' : 'futura'
            return (
              <li
                key={fase.id}
                className={`fase-voce fase-voce--${stato}`}
                aria-current={corrente ? 'step' : undefined}
              >
                <span className="fase-voce__numero">{fase.ordine}</span>
                <span className="fase-voce__nome">{fase.nome}</span>
                <span className="fase-voce__date">
                  {giornoMese(fase.dataInizio)} – {giornoMese(fase.dataFine)}
                </span>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

/** Il sole che sorge come indicatore: un semicerchio che si riempie con l'avanzamento. */
function Semicerchio({ percentuale }: { percentuale: number }) {
  return (
    <div
      className="semicerchio"
      role="progressbar"
      aria-label="Avanzamento nel Percorso IPEE"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentuale}
    >
      <svg viewBox="0 0 120 66" aria-hidden="true" focusable="false">
        <path className="semicerchio__traccia" d="M10 60 A50 50 0 0 1 110 60" pathLength={100} />
        <path
          className="semicerchio__riempimento"
          d="M10 60 A50 50 0 0 1 110 60"
          pathLength={100}
          strokeDasharray={`${percentuale} 100`}
        />
      </svg>
      <span className="semicerchio__valore">
        {percentuale}
        <span className="semicerchio__segno">%</span>
      </span>
    </div>
  )
}

/** La prossima Sessione e l'Esercizio in corso, con le scorciatoie verso il Piano di attività. */
function ProssimiAppuntamenti({ piano }: { piano: PianoDiAttivita }) {
  const adesso = new Date()
  const oggi = oggiIso(adesso)
  const sessione = prossimaSessione(sessioniDelPiano(piano), adesso)
  const esercizio = esercizioInCorso(eserciziDelPiano(piano), oggi)

  return (
    <section className="piano-prossimi" aria-labelledby="prossimi-titolo">
      <h2 id="prossimi-titolo" className="panoramica__etichetta">
        Cosa ti aspetta
      </h2>
      <div className="piano-prossimi__riquadri">
        <RiquadroSessione sessione={sessione} adesso={adesso} />
        <RiquadroEsercizio esercizio={esercizio} oggi={oggi} />
      </div>
      <div className="piano-prossimi__scorciatoie">
        <Link to="/area-riservata/piano" className="pulsante pulsante--terracotta">
          Apri il Piano di attività
        </Link>
      </div>
    </section>
  )
}

function RiquadroSessione({ sessione, adesso }: { sessione: Sessione | null; adesso: Date }) {
  if (!sessione) {
    return (
      <article className="piano-riquadro piano-riquadro--sessione" aria-labelledby="prossima-sessione">
        <h3 id="prossima-sessione" className="panoramica__etichetta">
          Prossima Sessione
        </h3>
        <p className="piano-riquadro__vuoto">
          Non hai Sessioni in programma al momento. Se ti aspettavi un incontro, scrivi all'Istituto: trovi
          i recapiti nella pagina <Link to="/contatti">Contatti</Link>.
        </p>
      </article>
    )
  }
  const inCorso = statoSessione(sessione, adesso) === 'in-corso'
  return (
    <article className="piano-riquadro piano-riquadro--sessione" aria-labelledby="prossima-sessione">
      <h3 id="prossima-sessione" className="panoramica__etichetta">
        {inCorso ? 'Sessione in corso' : 'Prossima Sessione'}
      </h3>
      <p className="piano-riquadro__quando">
        {inCorso ? 'In corso adesso' : capitalizza(distanzaInGiorni(giornoSessione(sessione), oggiIso(adesso)))}
      </p>
      <p className="piano-riquadro__titolo">{sessione.titolo}</p>
      <dl className="piano-riquadro__dettagli">
        <dt>Quando</dt>
        <dd>
          {giornoSettimana(sessione.inizio)}, {fasciaOraria(sessione.inizio, sessione.durataMinuti)}
        </dd>
        <dt>Dove</dt>
        <dd>{sessione.luogo}</dd>
        <dt>Operatore</dt>
        <dd>{sessione.operatore.nome}</dd>
        <dt>Tecnica</dt>
        <dd>{sessione.tecnica.nome}</dd>
        <dt>Modalità</dt>
        <dd>{etichettaModalita(sessione.modalita)}</dd>
      </dl>
    </article>
  )
}

function RiquadroEsercizio({ esercizio, oggi }: { esercizio: Esercizio | null; oggi: string }) {
  if (!esercizio) {
    return (
      <article className="piano-riquadro piano-riquadro--esercizio" aria-labelledby="esercizio-in-corso">
        <h3 id="esercizio-in-corso" className="panoramica__etichetta">
          Esercizio in corso
        </h3>
        <p className="piano-riquadro__vuoto">
          In questo momento non c'è nessun Esercizio da svolgere. Trovi i prossimi nel tuo Piano di attività.
        </p>
      </article>
    )
  }
  return (
    <article className="piano-riquadro piano-riquadro--esercizio" aria-labelledby="esercizio-in-corso">
      <h3 id="esercizio-in-corso" className="panoramica__etichetta">
        Esercizio in corso
      </h3>
      <p className="piano-riquadro__quando">Scade {distanzaInGiorni(esercizio.scadenza, oggi)}</p>
      <p className="piano-riquadro__titolo">{esercizio.titolo}</p>
      <dl className="piano-riquadro__dettagli">
        <dt>Scadenza</dt>
        <dd>{dataEstesa(esercizio.scadenza)}</dd>
        <dt>Durata</dt>
        <dd>{esercizio.durataMinuti} minuti</dd>
        <dt>Tecnica</dt>
        <dd>{esercizio.tecnica.nome}</dd>
      </dl>
      <Link to={`/area-riservata/esercizi/${esercizio.id}`} className="pulsante pulsante--inchiostro">
        Apri l'Esercizio
      </Link>
    </article>
  )
}

function capitalizza(testo: string): string {
  return testo.charAt(0).toUpperCase() + testo.slice(1)
}
