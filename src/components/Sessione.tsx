import { createContext, useContext, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { onCambioSessione, onFineSessione, sessioneCorrente } from '../dati'
import type { MotivoFineSessione, SessioneAccesso } from '../dati'

/**
 * Stato dell'accesso: `caricamento` finché non si sa se esiste una sessione
 * salvata (che sopravvive al refresh), poi `anonimo` o `autenticato`.
 * Da anonimo, `motivo` dice perché si è usciti: `uscita` voluta o sessione `scaduta`.
 */
export type StatoSessione =
  | { stato: 'caricamento' }
  | { stato: 'anonimo'; motivo?: MotivoFineSessione }
  | { stato: 'autenticato'; sessione: SessioneAccesso }

const ContestoSessione = createContext<StatoSessione>({ stato: 'caricamento' })

export function usaSessione(): StatoSessione {
  return useContext(ContestoSessione)
}

/**
 * Stato successivo a un aggiornamento della sessione. Il motivo dell'uscita, annunciato prima
 * che la sessione cada, sopravvive all'aggiornamento; se invece una sessione c'era e sparisce
 * senza annuncio (revocata o scaduta altrove), il motivo è `scaduta`.
 */
function prossimoStato(precedente: StatoSessione, sessione: SessioneAccesso | null): StatoSessione {
  if (sessione) return { stato: 'autenticato', sessione }
  if (precedente.stato === 'anonimo') return precedente
  return { stato: 'anonimo', motivo: precedente.stato === 'autenticato' ? 'scaduta' : undefined }
}

/** Radice del router: tiene lo stato dell'accesso per tutte le rotte, pubbliche e riservate. */
export function RadiceSessione() {
  const [stato, setStato] = useState<StatoSessione>({ stato: 'caricamento' })
  const { pathname } = useLocation()

  // Il motivo dell'uscita serve alla guardia per scegliere dove andare. Appena si è fuori dall'Area
  // riservata ha fatto il suo lavoro: va tolto, o la prossima visita all'Area porterebbe alla Home.
  const fuoriDallArea = !pathname.startsWith('/area-riservata')
  useEffect(() => {
    if (fuoriDallArea) setStato((corrente) => (corrente.stato === 'anonimo' && corrente.motivo ? { stato: 'anonimo' } : corrente))
  }, [fuoriDallArea])

  useEffect(() => {
    let attivo = true
    const aggiorna = (sessione: SessioneAccesso | null) => {
      if (attivo) setStato((precedente) => prossimoStato(precedente, sessione))
    }
    const smettiFine = onFineSessione((motivo) => {
      if (attivo) setStato({ stato: 'anonimo', motivo })
    })
    const smetti = onCambioSessione(aggiorna)
    sessioneCorrente()
      .then(aggiorna)
      .catch(() => {
        if (attivo) setStato((precedente) => (precedente.stato === 'anonimo' ? precedente : { stato: 'anonimo' }))
      })
    return () => {
      attivo = false
      smetti()
      smettiFine()
    }
  }, [])

  return (
    <ContestoSessione.Provider value={stato}>
      <Outlet />
    </ContestoSessione.Provider>
  )
}
