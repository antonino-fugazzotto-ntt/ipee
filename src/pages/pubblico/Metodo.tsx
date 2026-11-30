import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Testata } from '../../components/Testata'
import { Alba } from '../../components/Alba'
import { Foto } from '../../components/Foto'
import { Invito } from '../../components/Invito'
import { FASI, TECNICHE } from '../../config/metodo'
import { operatoriDellaTecnica } from '../../config/equipe'

export function Metodo() {
  return (
    <>
      <Testata
        titolo="Il metodo IPEE"
        introduzione="Che cos'è un Intervento PsicoEducativo Espressivo, come si articola in Fasi e quali Tecniche espressive offre l'Istituto."
        lato={<Alba />}
        ampio
      />

      <section className="sezione sezione--salvia" aria-labelledby="cose-titolo">
        <div className="contenitore due-colonne">
          <h2 id="cose-titolo" className="titolo-sezione due-colonne__titolo" data-rivela>
            Cos&apos;è
          </h2>
          <div className="due-colonne__corpo" data-rivela>
            <p className="dichiarazione">
              L&apos;IPEE è un programma a termine in cui il Paziente lavora con un mezzo espressivo, in
              Istituto e a casa, accompagnato da un Operatore.
            </p>
            <p>
              Non è una lezione e non richiede talento: l&apos;espressione è il mezzo, non il fine. Ciò che
              si produce (un disegno, un ritmo, una scena, una pagina) serve a rendere visibile ciò che è
              difficile dire, e diventa il punto da cui partire per parlarne.
            </p>
            <p>
              Ogni Percorso IPEE è costruito sulla persona: ha una data di inizio e una di fine, quattro
              Fasi e un Piano di attività che elenca nel tempo le Sessioni e gli Esercizi.
            </p>
          </div>
        </div>
      </section>

      <section className="sezione" aria-labelledby="fasi-titolo">
        <div className="contenitore fasi">
          <h2 id="fasi-titolo" className="titolo-sezione fasi__titolo" data-rivela>
            Le quattro Fasi
          </h2>
          <ol className="fasi__scala elenco-nudo">
            {FASI.map((f, i) => (
              <li key={f.id} className="fase" style={{ '--passo': i } as CSSProperties} data-rivela>
                <span className="fase__sole" aria-hidden="true" />
                <h3 className="fase__nome">{f.nome}</h3>
                <p className="fase__sintesi">{f.sintesi}</p>
                <p className="fase__testo">{f.testo}</p>
              </li>
            ))}
          </ol>
          <p className="fasi__nota" data-rivela>
            Le durate di ogni Fase cambiano da Percorso a Percorso: si stabiliscono insieme durante
            l&apos;Accoglienza.
          </p>
        </div>
      </section>

      <section className="sezione sezione--carta-scura" aria-labelledby="tecniche-metodo-titolo">
        <div className="contenitore">
          <h2 id="tecniche-metodo-titolo" className="titolo-sezione" data-rivela>
            Le quattro Tecniche espressive
          </h2>
          <ul className="tecniche-lunghe elenco-nudo">
            {TECNICHE.map((t) => {
              const operatori = operatoriDellaTecnica(t.id)
              return (
                <li key={t.id} className="tecnica-lunga" data-rivela>
                  <Foto id={t.foto} forma="arco" className="tecnica-lunga__foto" />
                  <div className="tecnica-lunga__testo">
                    <h3 className="tecnica-lunga__nome">{t.nome}</h3>
                    <p>{t.descrizione}</p>
                    <p className="tecnica-lunga__dettaglio">
                      <span>Materiali:</span> {t.materiali}.
                    </p>
                    <p className="tecnica-lunga__dettaglio">
                      <span>Con:</span>{' '}
                      {operatori.map((o, i) => (
                        <span key={o.id}>
                          {i > 0 && ', '}
                          {o.nome}
                        </span>
                      ))}{' '}
                      (<Link to="/equipe">Équipe</Link>)
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="sezione" aria-labelledby="differenza-titolo">
        <div className="contenitore differenza">
          <h2 id="differenza-titolo" className="titolo-sezione differenza__titolo" data-rivela>
            Sessione ed Esercizio
          </h2>
          <p className="differenza__intro" data-rivela>
            Un Percorso IPEE alterna due momenti, diversi per luogo, compagnia e ritmo.
          </p>
          <article className="momento momento--sessione" data-rivela>
            <h3 className="momento__nome">La Sessione</h3>
            <p>
              È un incontro in Istituto, individuale o di gruppo, con data, luogo e Operatore. Si basa su
              una Tecnica espressiva e dura circa un&apos;ora. Il giorno e l&apos;ora sono fissati nel Piano di
              attività.
            </p>
          </article>
          <article className="momento momento--esercizio" data-rivela>
            <h3 className="momento__nome">L&apos;Esercizio</h3>
            <p>
              È un&apos;attività che il Paziente svolge da solo, a casa, tra una Sessione e l&apos;altra. Ha
              istruzioni passo-passo, richiede pochi minuti e si trova nell&apos;Area riservata, insieme al Piano
              di attività.
            </p>
          </article>
          <div className="differenza__foto" data-rivela>
            <Foto id="matite" forma="semi" />
          </div>
        </div>
      </section>

      <Invito
        id="invito-metodo"
        titolo="Hai già un Percorso con noi?"
        testo="Entra nell'Area riservata per vedere il tuo Piano di attività e gli Esercizi della settimana."
        a="/accesso"
        etichetta="Area riservata"
      />
    </>
  )
}
