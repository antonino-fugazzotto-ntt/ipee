/**
 * Configurazione dell'Istituto (fittizio): unico punto in cui vivono nome,
 * contatti e crediti foto. Header, footer e pagine leggono da qui.
 */
export interface CreditoFoto {
  /** Descrizione breve dell'immagine */
  soggetto: string
  autore: string
  licenza: string
  url: string
}

export const ISTITUTO = {
  nome: 'Istituto Aurora',
  nomeCompleto: "Istituto Aurora – Centro per l'Intervento PsicoEducativo Espressivo",
  notaFittizio: 'Istituto fittizio – progetto di tesi',
  contatti: {
    indirizzo: "Via dell'Alba 12, 00100 Roma",
    telefono: '+39 06 5550 0142',
    email: 'info@istitutoaurora.example',
    orari: 'Dal lunedì al venerdì, 9:00–18:00',
  },
  /** Crediti delle fotografie pubblicate: li compila il ticket 07. */
  creditiFoto: [] as CreditoFoto[],
} as const

export const VOCI_MENU = [
  { a: '/istituto', etichetta: "L'Istituto" },
  { a: '/metodo', etichetta: 'Il metodo IPEE' },
  { a: '/equipe', etichetta: 'Équipe' },
  { a: '/contatti', etichetta: 'Contatti' },
] as const
