import type { ReactNode } from 'react'
import { ISTITUTO } from '../config/istituto'

interface Props {
  titolo: string
  introduzione: string
  children?: ReactNode
}

/** Scheletro di pagina: titolo, frase di apertura, contenuto opzionale. */
export function PaginaSegnaposto({ titolo, introduzione, children }: Props) {
  return (
    <div className="pagina">
      <title>{`${titolo} · ${ISTITUTO.nome}`}</title>
      <div className="contenitore pagina__corpo">
        <h1 className="pagina__titolo">{titolo}</h1>
        <p className="pagina__intro">{introduzione}</p>
        {children}
      </div>
    </div>
  )
}
