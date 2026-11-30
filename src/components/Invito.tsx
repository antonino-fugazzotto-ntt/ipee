import { Pulsante } from './Pulsante'

interface Props {
  id: string
  titolo: string
  testo: string
  a: string
  etichetta: string
}

/** Banda terracotta di chiusura, con il sole che sorge in basso a destra. */
export function Invito({ id, titolo, testo, a, etichetta }: Props) {
  return (
    <section className="sezione sezione--invito" aria-labelledby={id}>
      <div className="contenitore">
        <div className="invito" data-rivela>
          <span className="invito__sole" aria-hidden="true" />
          <h2 id={id} className="invito__titolo">
            {titolo}
          </h2>
          <p className="invito__testo">{testo}</p>
          <Pulsante a={a} variante="carta">
            {etichetta}
          </Pulsante>
        </div>
      </div>
    </section>
  )
}
