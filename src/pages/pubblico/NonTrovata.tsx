import { Link } from 'react-router-dom'
import { PaginaSegnaposto } from '../../components/PaginaSegnaposto'
import { Pulsante } from '../../components/Pulsante'

/** Indirizzo inesistente: si spiega cosa è successo e si offre una via d'uscita. */
export function NonTrovata() {
  return (
    <PaginaSegnaposto
      titolo="Pagina non trovata"
      introduzione="L'indirizzo potrebbe essere sbagliato, oppure la pagina non esiste più. Puoi ripartire dalla pagina iniziale."
    >
      <div className="pagina__azioni">
        <Pulsante a="/">Vai alla pagina iniziale</Pulsante>
        <Link to="/contatti" className="collegamento">
          Contatta l&apos;Istituto
        </Link>
      </div>
    </PaginaSegnaposto>
  )
}
