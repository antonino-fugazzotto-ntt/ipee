import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ISTITUTO } from '../../config/istituto'
import { faseAttuale, giornoSessione, oggiIso, pianoDiAttivita, statoVoce } from '../../dati'
import type { Esercizio, FasePiano, PianoDiAttivita, Sessione, StatoTemporale, VocePiano } from '../../dati'
import {
  dataCompatta,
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
  | { stato: 'pronto'; piano: PianoDiAttivita }

/** Piano di attività: il Percorso IPEE per Fase, con Sessioni (in Istituto) ed Esercizi (in autonomia). */
export function Piano() {
  const [caricamento, setCaricamento] = useState<Caricamento>({ stato: 'caricamento' })
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    let attivo = true
    pianoDiAttivita()
      .then((piano) => {
        if (attivo) setCaricamento({ stato: 'pronto', piano })
      })
      .catch(() => {
        if (attivo) setCaricamento({ stato: 'errore' })
      })
    return () => {
      attivo = false
    }
  }, [tentativo])

  return (
    <div className="piano">
      <title>{`Piano di attività · ${ISTITUTO.nome}`}</title>
      <div className="contenitore">
        <header className="piano__apertura">
          <p className="piano__etichetta">Area riservata</p>
          <h1 className="piano__titolo">Il tuo Piano di attività</h1>
          <p className="piano__intro">
            Il tuo Percorso IPEE, Fase per Fase. Le Sessioni si svolgono all'Istituto; gli Esercizi li fai
            tu, in autonomia, tra un incontro e l'altro.
          </p>
          <Legenda />
        </header>

        {caricamento.stato === 'caricamento' && (
          <p className="area__attesa" role="status">
            Stiamo preparando il tuo Piano di attività…
          </p>
        )}

        {caricamento.stato === 'errore' && (
          <div className="area__avviso" role="alert">
            <p>Non siamo riusciti a leggere il tuo Piano di attività. Controlla la connessione e riprova.</p>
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

        {caricamento.stato === 'pronto' && <ElencoFasi piano={caricamento.piano} />}
      </div>
    </div>
  )
}

function Legenda() {
  return (
    <ul className="elenco-nudo piano-legenda" aria-label="Come leggere il Piano">
      <li className="piano-legenda__voce">
        <span className="piano-legenda__segno piano-legenda__segno--sessione" aria-hidden="true" />
        <span>
          <strong>Sessione</strong>, in Istituto
        </span>
      </li>
      <li className="piano-legenda__voce">
        <span className="piano-legenda__segno piano-legenda__segno--esercizio" aria-hidden="true" />
        <span>
          <strong>Esercizio</strong>, in autonomia
        </span>
      </li>
    </ul>
  )
}

function ElencoFasi({ piano }: { piano: PianoDiAttivita }) {
  // Un solo "adesso" per tutta la pagina: tutte le voci si confrontano con lo stesso istante.
  const [adesso] = useState(() => new Date())

  if (piano.fasi.length === 0) {
    return (
      <p className="piano__vuoto">
        Non risulta ancora un Piano di attività per il tuo profilo. Se pensi sia un errore, scrivi
        all'Istituto: trovi i recapiti nella pagina <Link to="/contatti">Contatti</Link>.
      </p>
    )
  }

  const oggi = oggiIso(adesso)
  const corrente = faseAttuale(piano.fasi, oggi)
  // Il Piano si apre su oggi; prima dell'inizio del Percorso, sulla prima Fase.
  const apertaId = corrente?.id ?? piano.fasi[0].id
  return (
    <ol className="elenco-nudo piano__fasi">
      {piano.fasi.map((fase) => (
        <BloccoFase
          key={fase.id}
          fase={fase}
          attuale={fase.id === corrente?.id}
          aperta={fase.id === apertaId}
          adesso={adesso}
        />
      ))}
    </ol>
  )
}

function BloccoFase({
  fase,
  attuale,
  aperta,
  adesso,
}: {
  fase: FasePiano
  attuale: boolean
  aperta: boolean
  adesso: Date
}) {
  const titoloId = `fase-${fase.id}`
  const titoliSessioni = new Map(
    fase.voci.flatMap((v) => (v.tipo === 'sessione' ? [[v.sessione.id, v.sessione.titolo] as const] : [])),
  )
  // Nella Fase attuale ciò che è passato si raccoglie in un blocco chiuso, se resta altro da vedere.
  const passate = attuale ? fase.voci.filter((v) => statoVoce(v, adesso) === 'passato') : []
  const raccolte = passate.length < fase.voci.length ? passate : []
  const inVista = fase.voci.filter((v) => !raccolte.includes(v))

  const elenco = (voci: VocePiano[]) => (
    <ol className="elenco-nudo piano-fase__voci">
      {voci.map((voce) => {
        const stato = statoVoce(voce, adesso)
        return voce.tipo === 'sessione' ? (
          <VoceSessione key={voce.sessione.id} sessione={voce.sessione} stato={stato} />
        ) : (
          <VoceEsercizio
            key={voce.esercizio.id}
            esercizio={voce.esercizio}
            stato={stato}
            oggi={oggiIso(adesso)}
            sessioneDiOrigine={voce.esercizio.sessioneId ? titoliSessioni.get(voce.esercizio.sessioneId) : undefined}
          />
        )
      })}
    </ol>
  )

  return (
    <li className={`piano-fase${attuale ? ' piano-fase--attuale' : ''}`}>
      <section aria-labelledby={titoloId} aria-current={attuale ? 'step' : undefined}>
        <details open={aperta}>
          <summary className="piano-fase__testata">
            <span className="piano-fase__numero">Fase {fase.ordine}</span>
            <h2 id={titoloId} className="piano-fase__nome">
              {fase.nome}
            </h2>
            {attuale && <span className="piano-fase__attuale">Fase attuale</span>}
            <span className="piano-fase__date">
              Dal {giornoMese(fase.dataInizio)} al {giornoMese(fase.dataFine)}
              {fase.voci.length > 0 && ` · ${fase.voci.length} attività`}
            </span>
          </summary>
          <div className="piano-fase__corpo">
            <p className="piano-fase__descrizione">{fase.descrizione}</p>
            {fase.voci.length === 0 ? (
              <p className="piano-fase__vuota">In questa Fase non ci sono ancora Sessioni né Esercizi.</p>
            ) : (
              <>
                {raccolte.length > 0 && (
                  <details className="piano-passate">
                    <summary className="piano-passate__titolo">Già passate: {raccolte.length} attività</summary>
                    {elenco(raccolte)}
                  </details>
                )}
                {elenco(inVista)}
              </>
            )}
          </div>
        </details>
      </section>
    </li>
  )
}

const STATO_SESSIONE: Record<StatoTemporale, string> = {
  passato: 'Svolta',
  'in-corso': 'In corso',
  futuro: 'In programma',
}

const STATO_ESERCIZIO: Record<StatoTemporale, string> = {
  passato: 'Scaduto',
  'in-corso': 'Da svolgere ora',
  futuro: 'Da iniziare',
}

function VoceSessione({ sessione, stato }: { sessione: Sessione; stato: StatoTemporale }) {
  const data = dataCompatta(giornoSessione(sessione))
  return (
    <li className={`voce voce--sessione voce--${stato}`}>
      <div className="voce__data" aria-hidden="true">
        <span className="voce__giorno">{data.giorno}</span>
        <span className="voce__numero">{data.numero}</span>
        <span className="voce__mese">{data.mese}</span>
      </div>
      <div className="voce__corpo">
        <p className="voce__tipo">
          <span className="voce__segno voce__segno--sessione" aria-hidden="true" />
          Sessione · in Istituto
          <span className="voce__stato">{STATO_SESSIONE[stato]}</span>
        </p>
        <h3 className="voce__titolo">{sessione.titolo}</h3>
        <dl className="voce__dettagli">
          <div>
            <dt>Quando</dt>
            <dd>
              {giornoSettimana(sessione.inizio)}, {fasciaOraria(sessione.inizio, sessione.durataMinuti)}
            </dd>
          </div>
          <div>
            <dt>Dove</dt>
            <dd>{sessione.luogo}</dd>
          </div>
          <div>
            <dt>Operatore</dt>
            <dd>{sessione.operatore.nome}</dd>
          </div>
          <div>
            <dt>Tecnica espressiva</dt>
            <dd>{sessione.tecnica.nome}</dd>
          </div>
          <div>
            <dt>Modalità</dt>
            <dd>{etichettaModalita(sessione.modalita)}</dd>
          </div>
        </dl>
        <p className="voce__descrizione">{sessione.descrizione}</p>
      </div>
    </li>
  )
}

function VoceEsercizio({
  esercizio,
  stato,
  oggi,
  sessioneDiOrigine,
}: {
  esercizio: Esercizio
  stato: StatoTemporale
  oggi: string
  sessioneDiOrigine?: string
}) {
  const data = dataCompatta(esercizio.assegnatoIl)
  return (
    <li className={`voce voce--esercizio voce--${stato}`}>
      <div className="voce__data" aria-hidden="true">
        <span className="voce__giorno">dal</span>
        <span className="voce__numero">{data.numero}</span>
        <span className="voce__mese">{data.mese}</span>
      </div>
      <div className="voce__corpo">
        <p className="voce__tipo">
          <span className="voce__segno voce__segno--esercizio" aria-hidden="true" />
          Esercizio · in autonomia
          <span className="voce__stato">{STATO_ESERCIZIO[stato]}</span>
        </p>
        <h3 className="voce__titolo">
          <Link to={`/area-riservata/esercizi/${esercizio.id}`} className="voce__collegamento">
            {esercizio.titolo}
          </Link>
        </h3>
        <dl className="voce__dettagli">
          <div>
            <dt>Scadenza</dt>
            <dd>
              {dataEstesa(esercizio.scadenza)}
              {stato === 'in-corso' && ` (${distanzaInGiorni(esercizio.scadenza, oggi)})`}
            </dd>
          </div>
          <div>
            <dt>Durata stimata</dt>
            <dd>{esercizio.durataMinuti} minuti</dd>
          </div>
          <div>
            <dt>Tecnica espressiva</dt>
            <dd>{esercizio.tecnica.nome}</dd>
          </div>
          {sessioneDiOrigine && (
            <div>
              <dt>Nasce dalla Sessione</dt>
              <dd>{sessioneDiOrigine}</dd>
            </div>
          )}
        </dl>
        <p className="voce__descrizione">{esercizio.obiettivo}</p>
      </div>
    </li>
  )
}
