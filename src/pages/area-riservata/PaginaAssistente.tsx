import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Conversazione } from '../../components/Conversazione'
import { ISTITUTO } from '../../config/istituto'
import { conversazioni as leggiConversazioni } from '../../dati'
import type { Conversazione as DatiConversazione } from '../../dati'
import '../../styles/assistente.css'

const SUGGERIMENTI = [
  'Qual è la mia prossima Sessione?',
  "Come si fa l'Esercizio di questa settimana?",
  'In che Fase sono?',
] as const

const FORMATO_DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })

/**
 * Assistente a schermo intero. Si apre su una Conversazione (`?conversazione=`) e,
 * opzionalmente, su un Esercizio (`?esercizio=`); senza parametri parte una nuova Conversazione.
 */
export function PaginaAssistente() {
  const [parametri, setParametri] = useSearchParams()
  const conversazioneId = parametri.get('conversazione')
  const esercizioId = parametri.get('esercizio')
  const [elenco, setElenco] = useState<DatiConversazione[]>([])

  const carica = useCallback(() => {
    leggiConversazioni()
      .then(setElenco)
      // L'elenco è un comodo in più: senza, si può comunque scrivere.
      .catch(() => setElenco([]))
  }, [])

  useEffect(carica, [carica])

  function apri(id: string | null) {
    const prossimi = new URLSearchParams(parametri)
    if (id) prossimi.set('conversazione', id)
    else prossimi.delete('conversazione')
    setParametri(prossimi, { replace: id !== null && id === conversazioneId })
  }

  function allaCreazione(id: string) {
    const prossimi = new URLSearchParams(parametri)
    prossimi.set('conversazione', id)
    setParametri(prossimi, { replace: true })
    carica()
  }

  return (
    <div className="assistente-pagina">
      <title>{`Assistente · ${ISTITUTO.nome}`}</title>
      <div className="contenitore assistente-pagina__corpo">
        <aside className="assistente-pagina__lato" aria-label="Le tue Conversazioni">
          <p className="assistente-pagina__etichetta">Area riservata</p>
          <h1 className="assistente-pagina__titolo">Assistente</h1>
          <button type="button" className="pulsante pulsante--inchiostro assistente-pagina__nuova" onClick={() => apri(null)}>
            Nuova conversazione
          </button>
          {elenco.length > 0 && (
            <nav aria-label="Conversazioni precedenti">
              <ul className="assistente-pagina__elenco">
                {elenco.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="assistente-pagina__voce"
                      aria-current={c.id === conversazioneId ? 'true' : undefined}
                      onClick={() => apri(c.id)}
                    >
                      <span className="assistente-pagina__voce-titolo">{c.titolo}</span>
                      <span className="assistente-pagina__voce-data">{FORMATO_DATA.format(new Date(c.creataIl))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
        <Conversazione
          conversazioneId={conversazioneId}
          esercizioId={esercizioId}
          suggerimenti={SUGGERIMENTI}
          onConversazioneCreata={allaCreazione}
        />
      </div>
    </div>
  )
}
