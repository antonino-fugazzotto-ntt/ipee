import { ISTITUTO } from '../config/istituto'

/** Indirizzo `tel:` di un numero scritto con gli spazi. */
export function hrefTelefono(numero: string): string {
  return `tel:${numero.replace(/\s/g, '')}`
}

/** Telefono dell'Istituto come collegamento, da usare dentro una frase. */
export function TelefonoIstituto() {
  const { telefono } = ISTITUTO.contatti
  return (
    <a className="recapito-in-linea" href={hrefTelefono(telefono)}>
      {telefono}
    </a>
  )
}

/** Email dell'Istituto come collegamento, da usare dentro una frase. */
export function EmailIstituto() {
  const { email } = ISTITUTO.contatti
  return (
    <a className="recapito-in-linea" href={`mailto:${email}`}>
      {email}
    </a>
  )
}
