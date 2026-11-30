/**
 * Il metodo IPEE: Fasi del Percorso e Tecniche espressive.
 * Usato da Home, Il metodo IPEE ed Équipe. Gli id delle Tecniche sono stabili
 * (li riprende anche il database del ticket 03).
 */
import type { FotoId } from './foto'

export type TecnicaId = 'arte' | 'musica' | 'teatro' | 'scrittura'

export interface Tecnica {
  id: TecnicaId
  nome: string
  /** Nome breve, per gli elenchi della Home */
  breve: string
  /** Una riga */
  sintesi: string
  descrizione: string
  /** Cosa si fa, in concreto */
  materiali: string
  foto: FotoId
  /** Colore piatto del monogramma in Équipe (token CSS) */
  tono: 'terracotta' | 'terracotta-scura' | 'salvia-scura' | 'inchiostro'
}

export const TECNICHE: readonly Tecnica[] = [
  {
    id: 'arte',
    nome: 'Arte e disegno',
    breve: 'Arte',
    sintesi: 'Colore, segno e materia per dare un volto a ciò che le parole non raggiungono.',
    descrizione:
      'Si parte dal gesto, non dal risultato: una macchia di colore, una linea tracciata a occhi chiusi, un pezzo di argilla che prende forma sotto le dita. Non serve saper disegnare, serve avere voglia di guardare che cosa succede.',
    materiali: 'Acquerelli, pastelli, collage, argilla',
    foto: 'mani-colore',
    tono: 'terracotta',
  },
  {
    id: 'musica',
    nome: 'Musica e ritmo',
    breve: 'Musica',
    sintesi: 'Ritmo e suono, da soli o in gruppo, per ascoltarsi e ascoltare gli altri.',
    descrizione:
      'Si comincia dal respiro e dai passi, poi dal tamburo e dal pianoforte. Il ritmo condiviso mette tutti sullo stesso piano e permette di entrare in relazione prima ancora di parlare. Nessuna preparazione musicale richiesta.',
    materiali: 'Percussioni, pianoforte, voce, strumenti semplici',
    foto: 'pianoforte',
    tono: 'salvia-scura',
  },
  {
    id: 'teatro',
    nome: 'Teatro e drammatizzazione',
    breve: 'Teatro',
    sintesi: 'Corpo e voce per provare un gesto nuovo in uno spazio che lo accoglie.',
    descrizione:
      "Il palcoscenico dell'Istituto è un luogo dove sbagliare è permesso. Con giochi di ruolo, improvvisazioni e piccole scene si prova a dire in un altro modo ciò che di solito resta fermo, protetti dalla cornice del gioco.",
    materiali: 'Improvvisazione, maschere, voce e movimento',
    foto: 'teatro',
    tono: 'inchiostro',
  },
  {
    id: 'scrittura',
    nome: 'Scrittura espressiva',
    breve: 'Scrittura',
    sintesi: 'Frasi, appunti e racconti per mettere in ordine i pensieri, una riga alla volta.',
    descrizione:
      "Un quaderno, una penna, dieci minuti. Si scrive di getto, senza correggere e senza dover mostrare nulla a nessuno. Poi, se si vuole, si rilegge insieme all'Operatore e si sceglie una frase da tenere.",
    materiali: 'Quaderni, lettere mai spedite, racconti brevi, diari',
    foto: 'scrittura',
    tono: 'terracotta-scura',
  },
]

export interface Fase {
  id: 'accoglienza' | 'laboratori' | 'consolidamento' | 'chiusura'
  nome: string
  sintesi: string
  testo: string
}

/** Le quattro Fasi, in ordine. */
export const FASI: readonly Fase[] = [
  {
    id: 'accoglienza',
    nome: 'Accoglienza',
    sintesi: 'Ci si conosce e si definisce il Percorso.',
    testo:
      "L'Operatore incontra il Paziente, ascolta la sua storia e ciò che desidera dal Percorso IPEE. Insieme si scelgono le Tecniche espressive da provare, il ritmo delle Sessioni e le date di inizio e di fine.",
  },
  {
    id: 'laboratori',
    nome: 'Laboratori espressivi',
    sintesi: 'Si lavora, in Istituto e a casa.',
    testo:
      "È il cuore del Percorso. Le Sessioni in Istituto si alternano agli Esercizi da svolgere in autonomia: ogni incontro costruisce su quello precedente, con una Tecnica espressiva alla volta.",
  },
  {
    id: 'consolidamento',
    nome: 'Consolidamento',
    sintesi: 'Si rimette in ordine ciò che è emerso.',
    testo:
      "Si ripercorrono i lavori prodotti, si scelgono gli Esercizi che hanno funzionato meglio e si trasformano in abitudine, così che il Paziente possa portarli con sé anche fuori dall'Istituto.",
  },
  {
    id: 'chiusura',
    nome: 'Chiusura',
    sintesi: 'Si guarda il cammino fatto e ci si saluta.',
    testo:
      "L'ultima Fase è un momento di sintesi: si rivede il Percorso dall'inizio, si riconosce ciò che è cambiato e si lascia al Paziente ciò che serve per proseguire in autonomia. L'Istituto resta un punto di riferimento.",
  },
]
