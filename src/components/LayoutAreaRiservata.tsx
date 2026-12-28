import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ISTITUTO } from '../config/istituto'
import { esci } from '../dati'
import { AssistenteLaterale } from './AssistenteLaterale'
import { EmailIstituto, TelefonoIstituto } from './Recapiti'
import { Simbolo } from './Simbolo'

/**
 * Voci della navigazione dell'Area riservata. Il `seguito` del nome si nasconde alla vista su
 * mobile, così le voci stanno su una riga; per gli assistivi il nome resta intero.
 */
const VOCI_AREA = [
  { a: '/area-riservata', etichetta: 'Panoramica', seguito: '', esatta: true },
  { a: '/area-riservata/piano', etichetta: 'Piano', seguito: 'di attività', esatta: false },
  { a: '/area-riservata/scheda', etichetta: 'Scheda', seguito: 'anagrafica', esatta: false },
  { a: '/area-riservata/assistente', etichetta: 'Assistente', seguito: '', esatta: false },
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

  // La Conversazione a schermo intero riempie lo spazio che la testata lascia libero.
  const aSchermo = pathname.startsWith('/area-riservata/assistente')

  return (
    <AssistenteLaterale>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className={aSchermo ? 'area__schermo' : undefined}>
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
                  {voce.seguito && (
                    <>
                      {' '}
                      <span className="area__seguito">{voce.seguito}</span>
                    </>
                  )}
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
      </div>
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
