import { Link, NavLink } from 'react-router-dom'
import { ISTITUTO, VOCI_MENU } from '../config/istituto'
import { Pulsante } from './Pulsante'
import { Simbolo } from './Simbolo'

export function Header() {
  return (
    <header className="header">
      <div className="contenitore header__riga">
        <Link to="/" className="marchio" aria-label={`${ISTITUTO.nome}, pagina iniziale`}>
          <Simbolo className="marchio__simbolo" />
          <span className="marchio__nome">{ISTITUTO.nome}</span>
        </Link>
        <nav className="header__menu" aria-label="Principale">
          {VOCI_MENU.map((voce) => (
            <NavLink key={voce.a} to={voce.a} className="header__link">
              {voce.etichetta}
            </NavLink>
          ))}
        </nav>
        <div className="header__azione">
          <Pulsante a="/accesso">Area riservata</Pulsante>
        </div>
      </div>
    </header>
  )
}
