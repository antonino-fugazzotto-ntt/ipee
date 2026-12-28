import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { conversazioni as leggiConversazioni } from '../dati'
import type { Conversazione as DatiConversazione } from '../dati'
import { Conversazione, SUGGERIMENTI_ASSISTENTE } from './Conversazione'
import '../styles/assistente.css'
import '../styles/assistente-laterale.css'

/** Esercizio su cui il Paziente sta chiedendo: l'Assistente lo riceve insieme al messaggio. */
export interface EsercizioInFocus {
  id: string
  titolo: string
}

interface ApriAssistente {
  /** Apre il pannello già focalizzato su un Esercizio; senza, lo riapre com'era. */
  esercizio?: EsercizioInFocus
}

interface ContestoAssistente {
  apri: (opzioni?: ApriAssistente) => void
}

/** Fuori dalla cornice dell'Area riservata non c'è un pannello da aprire: `apri` non fa nulla. */
export const ContestoAssistente = createContext<ContestoAssistente>({ apri: () => {} })

/** Per aprire il pannello dell'Assistente da una pagina, ad esempio "Chiedi all'Assistente" in un Esercizio. */
export function usaAssistente(): ContestoAssistente {
  return useContext(ContestoAssistente)
}

const PERCORSO_ASSISTENTE = '/area-riservata/assistente'
const FOCALIZZABILI = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled])'
const FORMATO_DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })

/**
 * Assistente in ogni pagina dell'Area riservata: pulsante fisso in basso a destra e pannello
 * laterale (a tutto schermo su mobile). Nella pagina Assistente a schermo intero non compare.
 */
export function AssistenteLaterale({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [aperto, setAperto] = useState(false)
  // Il pannello nasce alla prima apertura e poi resta montato, nascosto: la Conversazione non si perde chiudendolo.
  const [aperturaFatta, setAperturaFatta] = useState(false)
  const [esercizio, setEsercizio] = useState<EsercizioInFocus | null>(null)
  const [conversazioneId, setConversazioneId] = useState<string | null>(null)
  const [chiave, setChiave] = useState(0)
  const [storico, setStorico] = useState(false)
  const [elenco, setElenco] = useState<DatiConversazione[] | 'errore' | null>(null)
  const idTitolo = useId()
  const finestra = useRef<HTMLDivElement>(null)
  const pulsanteFisso = useRef<HTMLButtonElement>(null)
  const chiAperto = useRef<HTMLElement | null>(null)
  const eraVisibile = useRef(false)
  // L'Esercizio in focus visto da `apri`, senza doverlo mettere tra le sue dipendenze.
  const esercizioCorrente = useRef<EsercizioInFocus | null>(null)

  const sullaPagina = pathname.startsWith(PERCORSO_ASSISTENTE)
  const visibile = aperto && !sullaPagina

  const apri = useCallback((opzioni?: ApriAssistente) => {
    chiAperto.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const nuovo = opzioni?.esercizio
    if (nuovo) {
      // Un altro Esercizio è un'altra domanda: si riparte da una Conversazione nuova.
      if (esercizioCorrente.current?.id !== nuovo.id) {
        setConversazioneId(null)
        setChiave((k) => k + 1)
      }
      esercizioCorrente.current = nuovo
      setEsercizio(nuovo)
    }
    setStorico(false)
    setAperturaFatta(true)
    setAperto(true)
  }, [])

  const chiudi = useCallback(() => setAperto(false), [])

  const contesto = useMemo(() => ({ apri }), [apri])

  // Apertura: il cursore va nel campo di testo. Chiusura: torna dov'era.
  useEffect(() => {
    if (visibile && !eraVisibile.current) {
      const campo = finestra.current?.querySelector<HTMLElement>('textarea')
      ;(campo ?? finestra.current)?.focus()
    } else if (!visibile && eraVisibile.current) {
      const ritorno = chiAperto.current?.isConnected ? chiAperto.current : pulsanteFisso.current
      ritorno?.focus()
    }
    eraVisibile.current = visibile
  }, [visibile])

  // Esc chiude, anche se il fuoco è sullo sfondo; la pagina sotto non scorre.
  useEffect(() => {
    if (!visibile) return
    const alTasto = (evento: globalThis.KeyboardEvent) => {
      if (evento.key === 'Escape') chiudi()
    }
    document.addEventListener('keydown', alTasto)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', alTasto)
      document.body.style.overflow = overflow
    }
  }, [visibile, chiudi])

  // Il pannello è modale: Tab resta al suo interno.
  function allaTastiera(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key !== 'Tab' || !finestra.current) return
    const elementi = [...finestra.current.querySelectorAll<HTMLElement>(FOCALIZZABILI)].filter((el) => !el.closest('[hidden]'))
    if (elementi.length === 0) return
    const primo = elementi[0]
    const ultimo = elementi[elementi.length - 1]
    const attivo = document.activeElement
    if (evento.shiftKey && (attivo === primo || attivo === finestra.current)) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && attivo === ultimo) {
      evento.preventDefault()
      primo.focus()
    }
  }

  function nuovaConversazione() {
    setConversazioneId(null)
    setChiave((k) => k + 1)
    setStorico(false)
  }

  function mostraStorico() {
    if (storico) {
      setStorico(false)
      return
    }
    setStorico(true)
    leggiConversazioni()
      .then(setElenco)
      .catch(() => setElenco('errore'))
  }

  function apriConversazione(id: string) {
    setConversazioneId(id)
    setStorico(false)
  }

  function togliEsercizio() {
    esercizioCorrente.current = null
    setEsercizio(null)
  }

  const parametri = new URLSearchParams()
  if (conversazioneId) parametri.set('conversazione', conversazioneId)
  if (esercizio) parametri.set('esercizio', esercizio.id)
  const aSchermoIntero = parametri.size > 0 ? `${PERCORSO_ASSISTENTE}?${parametri}` : PERCORSO_ASSISTENTE

  return (
    <ContestoAssistente.Provider value={contesto}>
      {children}

      {!sullaPagina && !visibile && (
        <button ref={pulsanteFisso} type="button" className="assistente-fisso" aria-haspopup="dialog" onClick={() => apri()}>
          <svg className="assistente-fisso__segno" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          Assistente
        </button>
      )}

      {aperturaFatta && (
        <div className="assistente-laterale" hidden={!visibile}>
          <div className="assistente-laterale__sfondo" onClick={chiudi} aria-hidden="true" />
          <div
            ref={finestra}
            className="assistente-laterale__pannello"
            role="dialog"
            aria-modal="true"
            aria-labelledby={idTitolo}
            tabIndex={-1}
            onKeyDown={allaTastiera}
          >
            <header className="assistente-laterale__testa">
              <h2 id={idTitolo} className="assistente-laterale__titolo">
                Assistente
              </h2>
              <button type="button" className="assistente-laterale__chiudi" onClick={chiudi}>
                Chiudi
              </button>
            </header>

            <div className="assistente-laterale__azioni">
              <button type="button" className="assistente-laterale__azione" onClick={nuovaConversazione}>
                Nuova conversazione
              </button>
              <button type="button" className="assistente-laterale__azione" aria-expanded={storico} onClick={mostraStorico}>
                Conversazioni precedenti
              </button>
              <Link className="assistente-laterale__azione" to={aSchermoIntero} onClick={chiudi}>
                Apri a schermo intero
              </Link>
            </div>

            {esercizio && (
              <p className="assistente-laterale__focus">
                <span>
                  Stai chiedendo di: <strong>{esercizio.titolo}</strong>
                </span>
                <button type="button" className="assistente-laterale__togli" onClick={togliEsercizio}>
                  Togli
                </button>
              </p>
            )}

            <nav className="assistente-laterale__storico" aria-label="Conversazioni precedenti" hidden={!storico}>
              {elenco === null && <p className="assistente-laterale__vuoto">Carico le Conversazioni…</p>}
              {elenco === 'errore' && (
                <p className="assistente-laterale__vuoto" role="alert">
                  Non riesco a caricare le Conversazioni precedenti. Riprova tra poco: puoi comunque scrivere all'Assistente.
                </p>
              )}
              {elenco !== 'errore' && elenco?.length === 0 && <p className="assistente-laterale__vuoto">Non ci sono ancora Conversazioni precedenti.</p>}
              {elenco && elenco !== 'errore' && elenco.length > 0 && (
                <ul>
                  {elenco.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        className="assistente-laterale__voce"
                        aria-current={c.id === conversazioneId ? 'true' : undefined}
                        onClick={() => apriConversazione(c.id)}
                      >
                        <span>{c.titolo}</span>
                        <span className="assistente-laterale__data">{FORMATO_DATA.format(new Date(c.creataIl))}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </nav>

            <div className="assistente-laterale__conversazione" hidden={storico}>
              <Conversazione
                key={chiave}
                conversazioneId={conversazioneId}
                esercizioId={esercizio?.id ?? null}
                suggerimenti={SUGGERIMENTI_ASSISTENTE}
                onConversazioneCreata={setConversazioneId}
              />
            </div>
          </div>
        </div>
      )}
    </ContestoAssistente.Provider>
  )
}
