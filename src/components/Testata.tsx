import type { ReactNode } from 'react'
import { ISTITUTO } from '../config/istituto'

interface Props {
  titolo: string
  introduzione: string
  /** Fotografia o motivo che chiude la colonna di destra */
  lato: ReactNode
  /** Colonna dell'immagine più larga (per il motivo senza fotografia) */
  ampio?: boolean
}

/** Apertura delle pagine pubbliche: titolo grande a sinistra, immagine a destra. */
export function Testata({ titolo, introduzione, lato, ampio = false }: Props) {
  return (
    <header className={ampio ? 'testata testata--ampio' : 'testata'}>
      <title>{`${titolo} · ${ISTITUTO.nome}`}</title>
      <div className="contenitore testata__corpo">
        <div className="testata__testo">
          <h1 className="testata__titolo">{titolo}</h1>
          <p className="testata__intro">{introduzione}</p>
        </div>
        <div className="testata__lato">{lato}</div>
      </div>
    </header>
  )
}
