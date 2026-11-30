import { PaginaSegnaposto } from '../../components/PaginaSegnaposto'
import { ISTITUTO } from '../../config/istituto'

export function Contatti() {
  const { indirizzo, telefono, email, orari } = ISTITUTO.contatti
  return (
    <PaginaSegnaposto titolo="Contatti" introduzione="Come raggiungere l'Istituto Aurora.">
      <address className="pagina__recapiti">
        <p>{indirizzo}</p>
        <p>{telefono}</p>
        <p>{email}</p>
        <p>{orari}</p>
      </address>
    </PaginaSegnaposto>
  )
}
