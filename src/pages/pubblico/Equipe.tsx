import type { CSSProperties } from 'react'
import { Testata } from '../../components/Testata'
import { Alba } from '../../components/Alba'
import { Foto } from '../../components/Foto'
import { Invito } from '../../components/Invito'
import { EQUIPE, iniziali } from '../../config/equipe'
import { TECNICHE } from '../../config/metodo'

export function Equipe() {
  return (
    <>
      <Testata
        titolo="Équipe"
        introduzione="Sei Operatori, ciascuno con una Tecnica espressiva da condurre. Sono le persone che incontrerai in Istituto."
        lato={<Alba />}
        ampio
      />

      <section className="sezione sezione--salvia" aria-label="Gli Operatori dell'Istituto">
        <ul className="contenitore equipe elenco-nudo">
          {EQUIPE.map((o) => {
            const tecnica = TECNICHE.find((t) => t.id === o.tecnica)!
            return (
              <li
                key={o.id}
                id={o.id}
                className="operatore"
                style={{ '--tono': `var(--${tecnica.tono})` } as CSSProperties}
                data-rivela
              >
                <div className="operatore__ritratto">
                  <Foto id={o.foto} forma="arco" />
                  <span className="operatore__sigla" aria-hidden="true">
                    {iniziali(o.nome)}
                  </span>
                </div>
                <div className="operatore__nome">
                  <h2 className="operatore__titolo">{o.nome}</h2>
                  <p className="operatore__ruolo">{o.ruolo}</p>
                </div>
                <div className="operatore__scheda">
                  <p className="operatore__tecnica">{tecnica.nome}</p>
                  <p className="operatore__bio">{o.bio}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <Invito
        id="invito-equipe"
        titolo="Prima di incontrarci"
        testo="Scopri come lavoriamo: le Fasi del Percorso IPEE, le Tecniche espressive e la differenza tra Sessione ed Esercizio."
        a="/metodo"
        etichetta="Il metodo IPEE"
      />
    </>
  )
}
