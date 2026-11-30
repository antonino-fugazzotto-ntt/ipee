import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

interface Props {
  a: string
  children: ReactNode
  variante?: 'terracotta' | 'inchiostro' | 'carta'
}

/** Pulsante-link: pillola piena, un'unica forma per tutto il sito. */
export function Pulsante({ a, children, variante = 'terracotta' }: Props) {
  return (
    <Link to={a} className={`pulsante pulsante--${variante}`}>
      {children}
    </Link>
  )
}
