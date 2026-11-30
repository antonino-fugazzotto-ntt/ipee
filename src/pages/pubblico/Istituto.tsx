import { Testata } from '../../components/Testata'
import { Foto } from '../../components/Foto'
import { Invito } from '../../components/Invito'
import { ISTITUTO } from '../../config/istituto'
import type { FotoId } from '../../config/foto'

const TAPPE = [
  {
    anno: '2011',
    testo:
      "Una psicologa, un pittore, una musicista e un attore aprono l'Istituto Aurora in una ex tipografia di quartiere: un unico stanzone, quattro tavoli e la convinzione che esprimersi sia un modo di stare meglio.",
  },
  {
    anno: '2015',
    testo:
      "Il lavoro dei primi anni diventa un metodo: nasce il Percorso IPEE in quattro Fasi, con Sessioni in Istituto ed Esercizi a casa.",
  },
  {
    anno: '2019',
    testo:
      "L'ex tipografia si allarga: arrivano il teatrino, la stanza della scrittura e il giardino interno, dove si fanno le Sessioni di gruppo nelle giornate di sole.",
  },
  {
    anno: '2024',
    testo:
      "Apre l'Area riservata: ogni Paziente può consultare la propria Scheda anagrafica, il Piano di attività e gli Esercizi, e farsi orientare dall'Assistente.",
  },
] as const

const SPAZI: readonly { nome: string; testo: string; foto?: FotoId }[] = [
  {
    nome: "L'atelier",
    foto: 'mani-colore',
    testo: "Grandi finestre a nord, tavoli lunghi e cavalletti: è la stanza di arte e disegno, sempre piena di luce.",
  },
  {
    nome: 'La sala dei suoni',
    foto: 'pianoforte',
    testo: "Tamburi, un pianoforte verticale e pareti trattate per far suonare le voci senza fatica.",
  },
  {
    nome: 'Il teatrino',
    foto: 'teatro',
    testo: 'Un piccolo palcoscenico con quaranta sedie e un sipario rosso, per le Sessioni di teatro e drammatizzazione.',
  },
  {
    nome: 'La stanza della scrittura',
    foto: 'scrittura',
    testo: 'Quattro scrivanie, una libreria e il silenzio: qui si scrive, e basta.',
  },
  {
    nome: 'Il giardino',
    testo: "Un cortile con un gelso e due panche, dove si aspetta, si respira e a volte si lavora all'aperto.",
  },
] 

export function Istituto() {
  return (
    <>
      <Testata
        titolo="L'Istituto"
        introduzione="Un luogo di quartiere dove l'arte, la musica, il teatro e la scrittura diventano strumenti per stare meglio."
        lato={<Foto id="cavalletti" forma="arco" priorita />}
      />

      <section className="sezione sezione--salvia" aria-labelledby="missione-titolo">
        <div className="contenitore due-colonne">
          <h2 id="missione-titolo" className="titolo-sezione due-colonne__titolo" data-rivela>
            La missione
          </h2>
          <div className="due-colonne__corpo" data-rivela>
            <p className="dichiarazione">
              Offrire a ogni Paziente un modo di esprimersi che non dipenda dalle parole, accanto a un
              Operatore che ascolta e non giudica.
            </p>
            <p>
              L&apos;Istituto Aurora eroga l&apos;IPEE, l&apos;Intervento PsicoEducativo Espressivo. Crediamo che il
              percorso di una persona si costruisca a passo proprio: per questo ogni Percorso IPEE ha una
              durata definita, Fasi chiare e un Piano di attività che il Paziente può sempre consultare.
            </p>
            <p>
              Lavoriamo in piccolo, con poche persone alla volta, e teniamo insieme due cose che spesso
              vanno separate: la cura per la persona e il piacere di fare qualcosa di bello con le mani.
            </p>
          </div>
        </div>
      </section>

      <section className="sezione" aria-labelledby="storia-titolo">
        <div className="contenitore storia">
          <h2 id="storia-titolo" className="titolo-sezione storia__titolo" data-rivela>
            La storia
          </h2>
          <ol className="storia__tappe elenco-nudo">
            {TAPPE.map((t) => (
              <li key={t.anno} className="tappa" data-rivela>
                <span className="tappa__anno">{t.anno}</span>
                <p className="tappa__testo">{t.testo}</p>
              </li>
            ))}
          </ol>
          <p className="storia__nota">
            {ISTITUTO.nome} è un istituto di fantasia, creato per un progetto di tesi: la sua storia è
            inventata.
          </p>
        </div>
      </section>

      <section className="sezione sezione--carta-scura" aria-labelledby="spazi-titolo">
        <div className="contenitore spazi">
          <h2 id="spazi-titolo" className="titolo-sezione spazi__titolo" data-rivela>
            Gli spazi
          </h2>
          <div className="spazi__foto" data-rivela>
            <Foto id="argilla" forma="semi" />
          </div>
          <ul className="spazi__elenco elenco-nudo">
            {SPAZI.map((s) => (
              <li key={s.nome} className="spazio" data-rivela>
                <h3 className="spazio__nome">{s.nome}</h3>
                <p>{s.testo}</p>
                {s.foto && <Foto id={s.foto} forma="arco" className="spazio__foto" />}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Invito
        id="invito-istituto"
        titolo="Vieni a conoscerci"
        testo="Le porte dell'Istituto sono aperte dal lunedì al venerdì: scrivici o chiamaci per fissare una prima visita."
        a="/contatti"
        etichetta="Contatti"
      />
    </>
  )
}
