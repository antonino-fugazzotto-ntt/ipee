import { createContext, useContext, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { onCambioSessione, sessioneCorrente } from '../dati'
import type { SessioneAccesso } from '../dati'

/**
 * Stato dell'accesso: `caricamento` finché non si sa se esiste una sessione
 * salvata (che sopravvive al refresh), poi `anonimo` o `autenticato`.
 */
export type StatoSessione =
  | { stato: 'caricamento' }
  | { stato: 'anonimo' }
  | { stato: 'autenticato'; sessione: SessioneAccesso }

const ContestoSessione = createContext<StatoSessione>({ stato: 'caricamento' })

export function usaSessione(): StatoSessione {
  return useContext(ContestoSessione)
}

function daSessione(sessione: SessioneAccesso | null): StatoSessione {
  return sessione ? { stato: 'autenticato', sessione } : { stato: 'anonimo' }
}

/** Radice del router: tiene lo stato dell'accesso per tutte le rotte, pubbliche e riservate. */
export function RadiceSessione() {
  const [stato, setStato] = useState<StatoSessione>({ stato: 'caricamento' })

  useEffect(() => {
    let attivo = true
    const smetti = onCambioSessione((sessione) => {
      if (attivo) setStato(daSessione(sessione))
    })
    sessioneCorrente()
      .then((sessione) => {
        if (attivo) setStato(daSessione(sessione))
      })
      .catch(() => {
        if (attivo) setStato({ stato: 'anonimo' })
      })
    return () => {
      attivo = false
      smetti()
    }
  }, [])

  return (
    <ContestoSessione.Provider value={stato}>
      <Outlet />
    </ContestoSessione.Provider>
  )
}
