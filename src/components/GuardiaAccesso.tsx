import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { usaSessione } from './Sessione'

/**
 * Protegge le rotte dell'Area riservata: senza accesso rimanda al login,
 * ricordando la pagina richiesta per tornarci dopo l'accesso.
 * Dopo un'uscita voluta porta alla Home; dopo una sessione scaduta al login, con il messaggio.
 */
export function GuardiaAccesso() {
  const sessione = usaSessione()
  const posizione = useLocation()

  if (sessione.stato === 'caricamento') {
    return (
      <p className="area__attesa" role="status">
        Verifica dell'accesso in corso…
      </p>
    )
  }
  if (sessione.stato === 'anonimo') {
    if (sessione.motivo === 'uscita') return <Navigate to="/" replace />
    return <Navigate to="/accesso" replace state={{ da: posizione.pathname + posizione.search, scaduta: sessione.motivo === 'scaduta' }} />
  }
  return <Outlet />
}
