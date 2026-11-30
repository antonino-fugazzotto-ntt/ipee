/** Punto d'ingresso del livello di accesso ai dati: le pagine importano solo da qui. */
export { accedi, esci, sessioneCorrente, onCambioSessione } from './accesso'
export type { EsitoAccesso } from './accesso'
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
export { CREDENZIALI_DEMO } from './credenzialiDemo'
export type { CredenzialiDemo } from './credenzialiDemo'
export type * from './tipi'
