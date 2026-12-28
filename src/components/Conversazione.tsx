import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { inviaMessaggio, messaggi as leggiMessaggi } from '../dati'
import type { Messaggio } from '../dati'
import { NUMERO_EMERGENZA, TELEFONO_AMICO } from '../config/emergenza'
import { EmailIstituto, TelefonoIstituto, hrefTelefono } from './Recapiti'
import '../styles/assistente.css'

/** Un messaggio come lo mostra la Conversazione: quelli appena scritti non hanno ancora un id del database. */
type VoceMessaggio = Pick<Messaggio, 'id' | 'ruolo' | 'testo' | 'rispostaDiSicurezza'>

/** Domande proposte quando la Conversazione è vuota: le stesse nella pagina e nel pannello laterale. */
export const SUGGERIMENTI_ASSISTENTE = [
  'Qual è la mia prossima Sessione?',
  "Come si fa l'Esercizio di questa settimana?",
  'In che Fase sono?',
] as const

export const NOTA_ASSISTENTE = "L'Assistente non sostituisce il tuo Operatore"
const LUNGHEZZA_MASSIMA = 2000
const ERRORE_RETE = "In questo momento non riesco a raggiungere l'Assistente. Riprova tra qualche minuto."
const ERRORE_LETTURA = 'Non riesco a caricare i messaggi di questa Conversazione. Controlla la connessione e riprova.'
const CONVERSAZIONE_ASSENTE = 'Non troviamo questa Conversazione. Se scrivi qui, ne inizi una nuova.'
/** Sotto questa soglia si dice quanti caratteri restano. */
const SOGLIA_CONTEGGIO = 200

interface Props {
  /** Conversazione da mostrare; `null` per iniziarne una nuova. */
  conversazioneId: string | null
  /** Esercizio su cui il Paziente sta chiedendo, passato all'Assistente. */
  esercizioId?: string | null
  /** Domande proposte quando la Conversazione è vuota. */
  suggerimenti?: readonly string[]
  /** Chiamata quando il primo messaggio crea una nuova Conversazione. */
  onConversazioneCreata?: (id: string) => void
}

/**
 * Conversazione con l'Assistente: elenco dei messaggi, campo di testo, indicatore di
 * scrittura e nota fissa. Riusabile nella pagina a schermo intero e nel pannello laterale.
 */
export function Conversazione({ conversazioneId, esercizioId = null, suggerimenti = [], onConversazioneCreata }: Props) {
  const [voci, setVoci] = useState<VoceMessaggio[]>([])
  const [testo, setTesto] = useState('')
  const [inAttesa, setInAttesa] = useState(false)
  const [avviso, setAvviso] = useState<string | null>(null)
  const [caricamento, setCaricamento] = useState(false)
  const [lettura, setLettura] = useState<'ok' | 'errore' | 'assente'>('ok')
  const [tentativo, setTentativo] = useState(0)
  // Cambia a ogni Conversazione aperta: una risposta in arrivo per la precedente non va mostrata in questa.
  const turno = useRef(0)
  // Id della Conversazione appena creata da questa istanza: i suoi messaggi sono già a schermo.
  const creataQui = useRef<string | null>(null)
  const elenco = useRef<HTMLDivElement>(null)
  const idCampo = useId()

  useEffect(() => {
    setAvviso(null)
    if (conversazioneId !== null && conversazioneId === creataQui.current) return
    turno.current += 1
    creataQui.current = null
    setVoci([])
    setInAttesa(false)
    setLettura('ok')
    setCaricamento(false)
    if (conversazioneId === null) return
    let attivo = true
    setCaricamento(true)
    leggiMessaggi(conversazioneId)
      .then((righe) => {
        if (!attivo) return
        setVoci(righe)
        if (righe.length === 0) setLettura('assente')
      })
      .catch(() => {
        if (attivo) setLettura('errore')
      })
      .finally(() => {
        if (attivo) setCaricamento(false)
      })
    return () => {
      attivo = false
    }
  }, [conversazioneId, tentativo])

  useEffect(() => {
    const el = elenco.current
    // Da vuota si legge dall'inizio, dal saluto.
    if (!el || voci.length === 0) return
    el.scrollTop = el.scrollHeight
    // La Risposta di sicurezza si legge dall'inizio: i numeri da chiamare devono essere subito in vista.
    const ultimo = el.querySelector<HTMLElement>('.assistente-messaggio--sicurezza:last-child')
    if (ultimo) el.scrollTop += ultimo.getBoundingClientRect().top - el.getBoundingClientRect().top
  }, [voci, inAttesa])

  async function invia(daInviare: string) {
    const pulito = daInviare.trim()
    if (pulito === '' || inAttesa || caricamento) return
    const mioTurno = turno.current
    // Una Conversazione che non esiste più non può ricevere messaggi: se ne crea una nuova.
    const id = lettura === 'assente' ? null : conversazioneId
    const provvisorio: VoceMessaggio = { id: `locale-${Date.now()}`, ruolo: 'paziente', testo: pulito, rispostaDiSicurezza: false }
    setAvviso(null)
    setTesto('')
    setVoci((precedenti) => [...precedenti, provvisorio])
    setInAttesa(true)
    try {
      const esito = await inviaMessaggio({ testo: pulito, conversazioneId: id, esercizioId })
      if (mioTurno !== turno.current) return
      if (esito.nonDisponibile) {
        // Nulla è stato salvato: si toglie il messaggio e si rimette nel campo, così basta riprovare.
        setVoci((precedenti) => precedenti.filter((v) => v.id !== provvisorio.id))
        rimettiNelCampo(pulito)
        setAvviso(esito.risposta)
        return
      }
      setVoci((precedenti) => [
        ...precedenti,
        { id: `assistente-${Date.now()}`, ruolo: 'assistente', testo: esito.risposta, rispostaDiSicurezza: esito.rispostaDiSicurezza },
      ])
      if (id === null && esito.conversazioneId) {
        setLettura('ok')
        creataQui.current = esito.conversazioneId
        onConversazioneCreata?.(esito.conversazioneId)
      }
    } catch {
      if (mioTurno !== turno.current) return
      setVoci((precedenti) => precedenti.filter((v) => v.id !== provvisorio.id))
      rimettiNelCampo(pulito)
      setAvviso(ERRORE_RETE)
    } finally {
      if (mioTurno === turno.current) setInAttesa(false)
    }
  }

  /** Il messaggio non inviato torna nel campo, senza cancellare ciò che si è scritto nel frattempo. */
  function rimettiNelCampo(nonInviato: string) {
    setTesto((scritto) => (scritto.trim() === '' ? nonInviato : `${nonInviato}\n${scritto}`).slice(0, LUNGHEZZA_MASSIMA))
  }

  function alSubmit(evento: FormEvent) {
    evento.preventDefault()
    void invia(testo)
  }

  function allaTastiera(evento: KeyboardEvent<HTMLTextAreaElement>) {
    // Invio manda il messaggio, Maiusc+Invio va a capo.
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault()
      void invia(testo)
    }
  }

  const vuota = voci.length === 0 && !caricamento && lettura === 'ok'
  const rimasti = LUNGHEZZA_MASSIMA - testo.length

  return (
    <section className="assistente-conversazione" aria-label="Conversazione con l'Assistente">
      <div className="assistente-conversazione__elenco" ref={elenco} role="log" aria-live="polite" aria-relevant="additions">
        {caricamento && <p className="assistente-conversazione__stato">Carico i messaggi…</p>}

        {lettura === 'errore' && (
          <div className="assistente-conversazione__avviso" role="alert">
            <p>{ERRORE_LETTURA}</p>
            <button type="button" className="collegamento" onClick={() => setTentativo((n) => n + 1)}>
              Riprova
            </button>
          </div>
        )}

        {lettura === 'assente' && voci.length === 0 && (
          <p className="assistente-conversazione__stato">{CONVERSAZIONE_ASSENTE}</p>
        )}

        {vuota && (
          <div className="assistente-conversazione__vuota">
            <p className="assistente-conversazione__saluto">Ciao, sono l'Assistente.</p>
            <p>
              Posso aiutarti a orientarti nel tuo Percorso IPEE: le prossime Sessioni, gli Esercizi, la Fase in cui ti trovi
              e il metodo.
            </p>
            {suggerimenti.length > 0 && (
              <ul className="assistente-conversazione__suggerimenti" aria-label="Domande suggerite">
                {suggerimenti.map((domanda) => (
                  <li key={domanda}>
                    <button type="button" className="assistente-conversazione__suggerimento" onClick={() => void invia(domanda)} disabled={inAttesa}>
                      {domanda}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {voci.map((voce) => (
          <article
            key={voce.id}
            className={[
              'assistente-messaggio',
              `assistente-messaggio--${voce.ruolo}`,
              voce.rispostaDiSicurezza ? 'assistente-messaggio--sicurezza' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <p className="assistente-messaggio__autore">
              {voce.ruolo === 'paziente' ? 'Tu' : voce.rispostaDiSicurezza ? 'Risposta di sicurezza' : 'Assistente'}
            </p>
            {voce.rispostaDiSicurezza && <AzioniDiSicurezza />}
            <p className="assistente-messaggio__testo">{voce.testo}</p>
          </article>
        ))}

        {inAttesa && (
          <p className="assistente-scrittura" role="status">
            <span className="assistente-scrittura__punti" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            L'Assistente sta scrivendo…
          </p>
        )}
      </div>

      {avviso && (
        <p className="assistente-conversazione__avviso" role="alert">
          {avviso}
        </p>
      )}

      <form className="assistente-compositore" onSubmit={alSubmit}>
        <label className="assistente-compositore__etichetta" htmlFor={idCampo}>
          Scrivi un messaggio all'Assistente
        </label>
        <div className="assistente-compositore__riga">
          <textarea
            id={idCampo}
            className="assistente-compositore__campo"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            onKeyDown={allaTastiera}
            maxLength={LUNGHEZZA_MASSIMA}
            rows={2}
            aria-describedby={rimasti <= SOGLIA_CONTEGGIO ? `${idCampo}-limite` : undefined}
            placeholder="Scrivi qui la tua domanda…"
          />
          <button type="submit" className="pulsante pulsante--terracotta" disabled={inAttesa || caricamento || testo.trim() === ''}>
            Invia
          </button>
        </div>
        {rimasti <= SOGLIA_CONTEGGIO && (
          <p id={`${idCampo}-limite`} className="assistente-compositore__nota">
            {rimasti === 0
              ? `Hai raggiunto il limite di ${LUNGHEZZA_MASSIMA} caratteri: il testo in più non viene inserito.`
              : `Caratteri rimasti: ${rimasti}`}
          </p>
        )}
        <p className="assistente-compositore__nota">{NOTA_ASSISTENTE}</p>
      </form>
    </section>
  )
}

/** Chi chiamare, a portata di tocco, prima ancora del testo della Risposta di sicurezza. */
function AzioniDiSicurezza() {
  return (
    <div className="assistente-sicurezza">
      <a className="pulsante pulsante--terracotta" href={hrefTelefono(NUMERO_EMERGENZA)}>
        Chiama il {NUMERO_EMERGENZA}
      </a>
      <a className="pulsante pulsante--inchiostro" href={hrefTelefono(TELEFONO_AMICO.numero)}>
        Chiama {TELEFONO_AMICO.nome}
      </a>
      <p className="assistente-sicurezza__istituto">
        Istituto: <TelefonoIstituto /> <EmailIstituto />
      </p>
    </div>
  )
}
