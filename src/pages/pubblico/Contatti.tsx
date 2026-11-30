import { Testata } from '../../components/Testata'
import { Foto } from '../../components/Foto'
import { Link } from 'react-router-dom'
import { ISTITUTO } from '../../config/istituto'
import { TECNICHE } from '../../config/metodo'

export function Contatti() {
  const { indirizzo, telefono, email, orari } = ISTITUTO.contatti
  return (
    <>
      <Testata
        titolo="Contatti"
        introduzione="Per una prima visita, per capire se l'IPEE fa al caso tuo, o semplicemente per una domanda: scrivici o chiamaci."
        lato={<Foto id="matite" forma="semi" priorita />}
      />

      <section className="sezione sezione--salvia" aria-labelledby="recapiti-titolo">
        <div className="contenitore recapiti">
          <h2 id="recapiti-titolo" className="titolo-sezione recapiti__titolo" data-rivela>
            Dove e quando
          </h2>
          <address className="recapiti__elenco">
            <dl className="recapiti__voci">
              <div className="recapito" data-rivela>
                <dt className="recapito__etichetta">Indirizzo</dt>
                <dd className="recapito__valore">{indirizzo}</dd>
              </div>
              <div className="recapito" data-rivela>
                <dt className="recapito__etichetta">Telefono</dt>
                <dd className="recapito__valore">
                  <a href={`tel:${telefono.replace(/\s/g, '')}`}>{telefono}</a>
                </dd>
              </div>
              <div className="recapito" data-rivela>
                <dt className="recapito__etichetta">Email</dt>
                <dd className="recapito__valore">
                  <a href={`mailto:${email}`}>{email}</a>
                </dd>
              </div>
              <div className="recapito" data-rivela>
                <dt className="recapito__etichetta">Orari</dt>
                <dd className="recapito__valore">{orari}</dd>
              </div>
            </dl>
          </address>
        </div>
      </section>

      <section className="sezione" aria-labelledby="arrivare-titolo">
        <div className="contenitore arrivare">
          <h2 id="arrivare-titolo" className="titolo-sezione arrivare__titolo" data-rivela>
            Come arrivare
          </h2>
          <div className="arrivare__corpo">
            <article className="mezzo" data-rivela>
              <h3 className="mezzo__nome">A piedi</h3>
              <p>
                Dalla stazione Termini servono circa quindici minuti. L&apos;ingresso è al numero 12, sotto
                l&apos;insegna con il semicerchio, accanto al portone verde.
              </p>
            </article>
            <article className="mezzo" data-rivela>
              <h3 className="mezzo__nome">Con i mezzi pubblici</h3>
              <p>
                Gli autobus urbani fermano in largo dell&apos;Alba, a cinquanta metri dall&apos;Istituto. Dalla
                fermata si vede il giardino con il gelso.
              </p>
            </article>
            <article className="mezzo" data-rivela>
              <h3 className="mezzo__nome">In auto</h3>
              <p>
                Nella via si trova parcheggio a pagamento. Se vieni per una Sessione e hai difficoltà a
                camminare, telefona: ti indichiamo dove fermarti vicino all&apos;ingresso.
              </p>
            </article>
            <p className="arrivare__nota" data-rivela>
              All&apos;arrivo suona al citofono con il nome dell&apos;Istituto: la segreteria ti accoglie e ti accompagna
              nella stanza giusta.
            </p>
          </div>
        </div>
      </section>
      <section className="sezione sezione--carta-scura" aria-labelledby="prima-visita-titolo">
        <div className="contenitore prima-visita">
          <div className="prima-visita__testo" data-rivela>
            <h2 id="prima-visita-titolo" className="titolo-sezione">
              La prima visita
            </h2>
            <p>
              Il primo incontro è un&apos;Accoglienza: si visitano gli spazi, si conosce un Operatore e si prova,
              se si vuole, una Tecnica espressiva. Nessuna preparazione richiesta.
            </p>
            <Link to="/metodo" className="collegamento">
              Scopri le Tecniche espressive
            </Link>
          </div>
          <ul className="prima-visita__archi elenco-nudo">
            {TECNICHE.map((t) => (
              <li key={t.id} className="arco-tecnica" data-rivela>
                <Foto id={t.foto} forma="arco" />
                <span className="arco-tecnica__nome">{t.nome}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
