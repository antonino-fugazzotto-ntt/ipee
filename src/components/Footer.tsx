import { Link } from 'react-router-dom'
import { ISTITUTO, VOCI_MENU } from '../config/istituto'

export function Footer() {
  const { contatti, creditiFoto } = ISTITUTO
  return (
    <footer className="footer">
      <div className="contenitore">
        <p className="footer__marchio" aria-hidden="true">
          Aurora
        </p>
        <div className="footer__corpo">
          <div className="footer__blocco footer__blocco--nome">
            <h2 className="footer__titolo">{ISTITUTO.nomeCompleto}</h2>
          </div>
          <nav className="footer__blocco" aria-label="Pagine del sito">
            <h2 className="footer__titolo">Il sito</h2>
            <ul className="elenco-nudo">
              {VOCI_MENU.map((voce) => (
                <li key={voce.a}>
                  <Link to={voce.a}>{voce.etichetta}</Link>
                </li>
              ))}
              <li>
                <Link to="/accesso">Area riservata</Link>
              </li>
            </ul>
          </nav>
          <address className="footer__blocco">
            <h2 className="footer__titolo">Contatti</h2>
            <p>{contatti.indirizzo}</p>
            <p>
              <a href={`tel:${contatti.telefono.replace(/\s/g, '')}`}>{contatti.telefono}</a>
            </p>
            <p>
              <a href={`mailto:${contatti.email}`}>{contatti.email}</a>
            </p>
            <p>{contatti.orari}</p>
          </address>
        </div>
        <div className="footer__chiusura">
          <p className="footer__crediti">
            <span>Crediti foto: </span>
            {creditiFoto.length === 0 ? (
              <span>nessuna fotografia ancora pubblicata.</span>
            ) : (
              creditiFoto.map((c, i) => (
                <span key={c.url}>
                  {i > 0 && ' · '}
                  <a href={c.url}>
                    {c.soggetto}, {c.autore} ({c.licenza})
                  </a>
                </span>
              ))
            )}
          </p>
          <p className="footer__nota">{ISTITUTO.notaFittizio}</p>
        </div>
      </div>
    </footer>
  )
}
