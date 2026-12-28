import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ISTITUTO } from '../config/istituto'
import { esci } from '../dati'
import { AssistenteLaterale } from './AssistenteLaterale'
import { EmailIstituto, TelefonoIstituto } from './Recapiti'
import { Simbolo } from './Simbolo'

/** Voci della navigazione dell'Area riservata: ogni ticket aggiunge la sua. */
const VOCI_AREA = [
  { a: '/area-riservata', etichetta: 'Panoramica', esatta: true },
  { a: '/area-riservata/piano', etichetta: 'Piano di attività', esatta: false },
  { a: '/area-riservata/scheda', etichetta: 'Scheda anagrafica', esatta: false },
  { a: '/area-riservata/assistente', etichetta: 'Assistente', esatta: false },
] as const

/** Cornice dell'Area riservata: intestazione sobria con navigazione e uscita, visibile in ogni pagina. */
export function LayoutAreaRiservata() {
  const { pathname } = useLocation()
  const [uscita, setUscita] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  async function alLogout() {
    setUscita(true)
    // `esci` annuncia l'uscita voluta: la guardia porta alla Home invece che al login.
    await esci()
  }

  return (
    <AssistenteLaterale>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <header className="header area__header">
        <div className="contenitore header__riga area__riga">
          <Link to="/area-riservata" className="marchio" aria-label={`${ISTITUTO.nome}, Area riservata`}>
            <Simbolo className="marchio__simbolo" />
            <span className="marchio__nome">{ISTITUTO.nome}</span>
          </Link>
          <nav className="header__menu" aria-label="Area riservata">
            {VOCI_AREA.map((voce) => (
              <NavLink key={voce.a} to={voce.a} end={voce.esatta} className="header__link">
                {voce.etichetta}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="pulsante pulsante--inchiostro" onClick={alLogout} disabled={uscita}>
            Esci
          </button>
        </div>
      </header>
      <main id="contenuto" tabIndex={-1} className="area">
        <Outlet />
      </main>
      <footer className="area__piede">
        <div className="contenitore area__piede-corpo">
          <address className="area__recapiti">
            <span>Hai bisogno dell'Istituto?</span>
            <TelefonoIstituto />
            <EmailIstituto />
            <Link to="/contatti" className="recapito-in-linea">
              Contatti
            </Link>
          </address>
          <p>{ISTITUTO.notaFittizio}</p>
        </div>
      </footer>
    </AssistenteLaterale>
  )
}
