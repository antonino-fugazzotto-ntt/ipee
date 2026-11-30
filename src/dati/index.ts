/** Punto d'ingresso del livello di accesso ai dati: le pagine importano solo da qui. */
export { accedi, esci, sessioneCorrente, onCambioSessione } from './accesso'
export type { EsitoAccesso } from './accesso'
export { MESSAGGIO_SESSIONE_SCADUTA, onFineSessione } from './fineSessione'
export type { MotivoFineSessione } from './fineSessione'
export { pazienteCorrente, percorsoCorrente } from './paziente'
export { faseAttuale, oggiIso } from './percorso'
export { pianoDiAttivita } from './pianoDiAttivita'
export {
  FUSO_ISTITUTO,
  eserciziDelPiano,
  esercizioInCorso,
  giornoSessione,
  ordinaVoci,
  prossimaSessione,
  sessioniDelPiano,
  statoEsercizio,
  statoSessione,
  statoVoce,
} from './piano'
export { esercizio } from './esercizio'
export type { DettaglioEsercizio, SessioneCollegata } from './esercizio'
export { schedaAnagrafica } from './schedaAnagrafica'
export type { SchedaAnagrafica } from './schedaAnagrafica'
export { conversazioni, inviaMessaggio, messaggi } from './assistente'
export type {
  Conversazione,
  Messaggio,
  RichiestaMessaggio,
  RispostaAssistente,
  RuoloMessaggio,
} from './assistente'
export { CREDENZIALI_DEMO } from './credenzialiDemo'
export type { CredenzialiDemo } from './credenzialiDemo'
export type * from './tipi'
