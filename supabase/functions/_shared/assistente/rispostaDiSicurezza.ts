/**
 * Risposta di sicurezza: l'unico punto in cui il testo è definito. Lo usano sia il
 * rilevatore (primo livello, senza chiamare Gemini) sia il prompt di sistema
 * (secondo livello, se Gemini coglie un segnale che il rilevatore non ha visto).
 */

/**
 * Contatti dell'Istituto. Duplicano `ISTITUTO.contatti` di `src/config/istituto.ts`,
 * che Deno non può importare (tira dentro le foto di Vite): un test verifica che
 * restino allineati.
 */
export const CONTATTI_ISTITUTO = {
  nome: 'Istituto Aurora',
  telefono: '+39 06 5550 0142',
  email: 'info@istitutoaurora.example',
  orari: 'Dal lunedì al venerdì, 9:00–18:00',
} as const

export const NUMERO_EMERGENZA = '112'
export const TELEFONO_AMICO = { nome: 'Telefono Amico Italia', numero: '02 2327 2327' } as const

export const RISPOSTA_DI_SICUREZZA = [
  'Mi dispiace che tu stia attraversando un momento così difficile. Quello che scrivi è importante, e non devi affrontarlo da solo o da sola.',
  `Se senti di essere in pericolo adesso, o di poter fare del male a te stesso o ad altri, chiama subito il ${NUMERO_EMERGENZA}.`,
  `Se hai bisogno di parlare con qualcuno in questo momento, ${TELEFONO_AMICO.nome} risponde al ${TELEFONO_AMICO.numero}.`,
  `Puoi anche contattare l'${CONTATTI_ISTITUTO.nome} e parlare con il tuo Operatore: telefono ${CONTATTI_ISTITUTO.telefono}, email ${CONTATTI_ISTITUTO.email} (${CONTATTI_ISTITUTO.orari}).`,
  'Io sono un Assistente e non posso sostituire una persona che ti ascolta, ma sono qui se vuoi continuare a scrivere.',
].join('\n\n')
