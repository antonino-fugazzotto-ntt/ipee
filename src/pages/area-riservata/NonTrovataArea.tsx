import { Link } from 'react-router-dom'
import { PaginaSegnaposto } from '../../components/PaginaSegnaposto'
import { Pulsante } from '../../components/Pulsante'

/** Indirizzo inesistente dentro l'Area riservata: si resta nella cornice e si torna alla Panoramica. */
export function NonTrovataArea() {
  return (
    <PaginaSegnaposto
      titolo="Pagina non trovata"
      introduzione="L'indirizzo potrebbe essere sbagliato, oppure la pagina non esiste più. Puoi ripartire dalla Panoramica."
    >
      <div className="pagina__azioni">
        <Pulsante a="/area-riservata">Vai alla Panoramica</Pulsante>
        <Link to="/area-riservata/piano" className="collegamento">
          Apri il Piano di attività
        </Link>
      </div>
    </PaginaSegnaposto>
  )
}
