import { costruisciIstruzioniDiSistema } from './prompt.ts'
import { rilevaRischio } from './rilevatoreRischio.ts'
import { RISPOSTA_DI_SICUREZZA } from './rispostaDiSicurezza.ts'
import { ErroreRichiesta } from './tipi.ts'
import type { DipendenzeGestore, RichiestaAssistente, RispostaGestore } from './tipi.ts'

/** Quanti Messaggi precedenti entrano nel prompt. */
export const MESSAGGI_DI_STORICO = 10
/** Lunghezza massima di un messaggio del Paziente. */
export const LUNGHEZZA_MASSIMA_MESSAGGIO = 2000

export const MESSAGGIO_NON_DISPONIBILE =
  'In questo momento non riesco a risponderti. Riprova tra qualche minuto; se la domanda è urgente, scrivi o telefona all\'Istituto oppure parlane con il tuo Operatore.'

function titoloDa(testo: string): string {
  const compatto = testo.replace(/\s+/g, ' ').trim()
  return compatto.length <= 60 ? compatto : `${compatto.slice(0, 57).trimEnd()}…`
}

/**
 * Cuore dell'Assistente, indipendente da HTTP e Deno: Gemini e l'accesso ai dati sono iniettati.
 *
 * 1. Rilevatore di rischio: se scatta, salva e restituisce la Risposta di sicurezza senza chiamare Gemini.
 * 2. Altrimenti costruisce il prompt (istruzioni, IPEE, Scheda minima, Piano, Esercizio focalizzato, storico).
 * 3. Chiama Gemini e salva i due Messaggi (creando la Conversazione se manca l'id).
 * 4. Se Gemini non risponde restituisce il messaggio cortese e non salva nulla: il Paziente può riprovare
 *    senza duplicati.
 */
export async function gestisciMessaggio(
  richiesta: RichiestaAssistente,
  { gemini, repository, adesso = () => new Date() }: DipendenzeGestore,
): Promise<RispostaGestore> {
  const testo = richiesta.testo?.trim() ?? ''
  if (testo === '') throw new ErroreRichiesta('Il messaggio è vuoto.')
  if (testo.length > LUNGHEZZA_MASSIMA_MESSAGGIO) {
    throw new ErroreRichiesta(`Il messaggio supera i ${LUNGHEZZA_MASSIMA_MESSAGGIO} caratteri.`)
  }

  let conversazioneId = richiesta.conversazioneId ?? null
  if (conversazioneId !== null && (await repository.conversazione(conversazioneId)) === null) {
    throw new ErroreRichiesta('Conversazione non trovata.', 404)
  }

  async function salvaScambio(risposta: string, rispostaDiSicurezza: boolean): Promise<string> {
    const id = conversazioneId ?? (await repository.creaConversazione(richiesta.paziente.id, titoloDa(testo)))
    await repository.salvaMessaggio({ conversazioneId: id, ruolo: 'paziente', testo, rispostaDiSicurezza: false })
    await repository.salvaMessaggio({ conversazioneId: id, ruolo: 'assistente', testo: risposta, rispostaDiSicurezza })
    return id
  }

  // Primo livello: nessuna chiamata a Gemini.
  if (rilevaRischio(testo)) {
    conversazioneId = await salvaScambio(RISPOSTA_DI_SICUREZZA, true)
    return { risposta: RISPOSTA_DI_SICUREZZA, rispostaDiSicurezza: true, conversazioneId, nonDisponibile: false }
  }

  let risposta: string
  try {
    const [piano, storico] = await Promise.all([
      repository.piano(),
      conversazioneId === null ? Promise.resolve([]) : repository.messaggiRecenti(conversazioneId, MESSAGGI_DI_STORICO),
    ])
    risposta = await gemini.genera({
      istruzioniDiSistema: costruisciIstruzioniDiSistema({
        paziente: richiesta.paziente,
        piano,
        esercizioId: richiesta.esercizioId,
        oggi: adesso(),
      }),
      contenuti: [
        ...storico.map((m) => ({ ruolo: m.ruolo === 'paziente' ? ('user' as const) : ('model' as const), testo: m.testo })),
        { ruolo: 'user' as const, testo },
      ],
    })
    if (risposta.trim() === '') throw new Error('Gemini ha restituito una risposta vuota.')
  } catch (errore) {
    console.error('Assistente: Gemini non disponibile', errore)
    return { risposta: MESSAGGIO_NON_DISPONIBILE, rispostaDiSicurezza: false, conversazioneId, nonDisponibile: true }
  }

  conversazioneId = await salvaScambio(risposta.trim(), false)
  return { risposta: risposta.trim(), rispostaDiSicurezza: false, conversazioneId, nonDisponibile: false }
}
