import { Footer } from '../../components/Footer'
import { Header } from '../../components/Header'
import { PaginaSegnaposto } from '../../components/PaginaSegnaposto'

/** Al posto della schermata tecnica del router, se una pagina si interrompe per un errore. */
export function ErroreImprevisto() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <PaginaSegnaposto
          titolo="Qualcosa non ha funzionato"
          introduzione="La pagina si è interrotta per un errore. Ricaricala: se succede ancora, scrivi o telefona all'Istituto."
        >
          <div className="pagina__azioni">
            <button type="button" className="pulsante pulsante--terracotta" onClick={() => window.location.reload()}>
              Ricarica la pagina
            </button>
          </div>
        </PaginaSegnaposto>
      </main>
      <Footer />
    </>
  )
}
