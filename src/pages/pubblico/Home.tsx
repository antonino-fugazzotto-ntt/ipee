import { Link } from 'react-router-dom'
import { ISTITUTO } from '../../config/istituto'
import { Pulsante } from '../../components/Pulsante'

const TECNICHE = [
  {
    nome: 'Arte',
    testo: 'Colore, segno e materia per dare un volto a ciò che le parole non raggiungono.',
  },
  {
    nome: 'Musica',
    testo: 'Ritmo e suono, da soli o in gruppo, per ascoltarsi e ascoltare gli altri.',
  },
  {
    nome: 'Teatro',
    testo: 'Corpo e voce per provare un gesto nuovo in uno spazio che lo accoglie.',
  },
  {
    nome: 'Scrittura',
    testo: 'Frasi, appunti e racconti per mettere in ordine i pensieri, una riga alla volta.',
  },
]

export function Home() {
  return (
    <>
      <title>{`${ISTITUTO.nome} · Percorsi di intervento psicoeducativo espressivo`}</title>

      <section className="hero" aria-labelledby="hero-titolo">
        <div className="hero__alba" aria-hidden="true">
          <span className="hero__disco hero__disco--esterno" />
          <span className="hero__disco hero__disco--medio" />
          <span className="hero__disco hero__disco--sole" />
        </div>
        <div className="contenitore hero__corpo">
          <h1 id="hero-titolo" className="hero__titolo">
            Dare forma a ciò che si sente
          </h1>
          <p className="hero__frase">
            L&apos;Istituto Aurora accompagna ogni Paziente in un Percorso IPEE: Sessioni creative in
            Istituto ed Esercizi da svolgere a casa, a passo proprio.
          </p>
          <div className="hero__azioni">
            <Pulsante a="/accesso">Entra nell&apos;Area riservata</Pulsante>
            <Link to="/metodo" className="collegamento">
              Scopri il metodo
            </Link>
          </div>
        </div>
      </section>

      <section className="sezione sezione--salvia" aria-labelledby="ipee-titolo">
        <div className="contenitore ipee">
          <div className="ipee__apertura" data-rivela>
            <h2 id="ipee-titolo" className="titolo-sezione">
              Cos&apos;è l&apos;IPEE
            </h2>
            <p className="dichiarazione">
              L&apos;Intervento PsicoEducativo Espressivo usa l&apos;arte, la musica, il teatro e la scrittura per
              trovare parole e forme a ciò che è difficile dire.
            </p>
          </div>
          <div className="ipee__voci">
            <article className="voce" data-rivela>
              <h3 className="voce__titolo">Sessioni in Istituto</h3>
              <p>
                Incontri individuali o di gruppo, condotti da un Operatore, ciascuno costruito su una
                Tecnica espressiva.
              </p>
            </article>
            <article className="voce" data-rivela>
              <h3 className="voce__titolo">Esercizi tra una Sessione e l&apos;altra</h3>
              <p>
                Attività da svolgere in autonomia, con istruzioni passo-passo, per portare a casa ciò
                che nasce in Istituto.
              </p>
            </article>
            <article className="voce" data-rivela>
              <h3 className="voce__titolo">Un Percorso in Fasi</h3>
              <p>
                Dall&apos;accoglienza ai laboratori fino alla chiusura: un Percorso IPEE ha una data di inizio,
                una di fine e tappe chiare.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="sezione" aria-labelledby="tecniche-titolo">
        <div className="contenitore tecniche">
          <h2 id="tecniche-titolo" className="titolo-sezione tecniche__titolo" data-rivela>
            Quattro modi per esprimersi
          </h2>
          <ul className="tecniche__elenco elenco-nudo">
            {TECNICHE.map((t) => (
              <li key={t.nome} className="tecnica" data-rivela>
                <span className="tecnica__nome">{t.nome}</span>
                <span className="tecnica__testo">{t.testo}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sezione sezione--invito" aria-labelledby="invito-titolo">
        <div className="contenitore">
          <div className="invito" data-rivela>
            <span className="invito__sole" aria-hidden="true" />
            <h2 id="invito-titolo" className="invito__titolo">
              Il tuo Percorso, sempre con te
            </h2>
            <p className="invito__testo">
              Nell&apos;Area riservata il Paziente trova la propria Scheda anagrafica, il Piano di attività,
              gli Esercizi e l&apos;Assistente, che aiuta a orientarsi nel Percorso.
            </p>
            <Pulsante a="/accesso" variante="carta">
              Area riservata
            </Pulsante>
          </div>
        </div>
      </section>
    </>
  )
}
