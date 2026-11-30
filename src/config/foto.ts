/**
 * Fotografie del sito (licenza Unsplash), salvate in `src/assets/foto/`.
 * Qui vivono nome del file, testo alternativo e crediti: il footer legge i crediti
 * da `ISTITUTO.creditiFoto`, che li deriva da questo elenco.
 *
 * Nessun volto riconoscibile in primo piano: mani, strumenti, spazi vuoti.
 */
export type FotoId =
  | 'mani-colore'
  | 'argilla'
  | 'cavalletti'
  | 'pianoforte'
  | 'teatro'
  | 'scrittura'
  | 'matite'
  | 'tamburo'

export interface FotoDef {
  /** File in src/assets/foto/ */
  file: string
  /** Testo alternativo: cosa mostra l'immagine */
  alt: string
  /** Colore piatto mostrato finché il file non c'è (token CSS) */
  tono: 'terracotta' | 'terracotta-scura' | 'salvia' | 'salvia-scura' | 'inchiostro'
  /** Soggetto per i crediti */
  soggetto: string
  autore: string
  /** Pagina della fotografia su Unsplash */
  pagina: string
}

export const FOTO: Record<FotoId, FotoDef> = {
  'mani-colore': {
    file: 'mani-colore.jpg',
    alt: 'Mani sporche di colore che mescolano le tinte su una tavolozza',
    tono: 'terracotta',
    soggetto: 'Mani che mescolano i colori',
    autore: 'Jonathan Borba',
    pagina: 'https://unsplash.com/photos/hands-mixing-colorful-paints-on-a-palette-8iS2kIjWm4g',
  },
  argilla: {
    file: 'argilla.jpg',
    alt: 'Mani sporche di argilla che modellano una ciotola sul tornio',
    tono: 'salvia-scura',
    soggetto: "Mani che modellano l'argilla",
    autore: 'Vitaly Gariev',
    pagina: 'https://unsplash.com/photos/hands-sculpt-a-clay-pot-on-the-potters-wheel-miTlsTvoLVg',
  },
  cavalletti: {
    file: 'cavalletti.jpg',
    alt: 'Cavalletti disposti in cerchio in un atelier pieno di luce',
    tono: 'salvia',
    soggetto: 'Cavalletti in un atelier luminoso',
    autore: 'Cat Guffin',
    pagina: 'https://unsplash.com/photos/an-empty-art-studio-with-easels-awaits-0Ip-dmYYIcI',
  },
  pianoforte: {
    file: 'pianoforte.jpg',
    alt: 'Primo piano di mani che suonano i tasti di un pianoforte',
    tono: 'salvia-scura',
    soggetto: 'Mani sui tasti di un pianoforte',
    autore: 'Xingchen Yan',
    pagina: 'https://unsplash.com/photos/a-person-playing-a-piano-with-their-hands-sSAPsKOaUZ4',
  },
  teatro: {
    file: 'teatro.jpg',
    alt: 'Un teatro vuoto con sipari rossi e file di poltrone',
    tono: 'inchiostro',
    soggetto: 'Un teatro vuoto con i sipari rossi',
    autore: 'Richard Heinen',
    pagina: 'https://unsplash.com/photos/an-empty-theater-with-red-curtains-and-seats-25OeoEKoNP8',
  },
  scrittura: {
    file: 'scrittura.jpg',
    alt: 'Una mano che scrive con la penna su un quaderno',
    tono: 'salvia',
    soggetto: 'Una mano che scrive su un quaderno',
    autore: 'nedimshoots',
    pagina: 'https://unsplash.com/photos/a-person-writing-on-a-notebook-with-a-pen-6CQy1skIbRs',
  },
  matite: {
    file: 'matite.jpg',
    alt: 'Matite colorate appoggiate su un tavolo bianco',
    tono: 'terracotta',
    soggetto: 'Matite colorate su un tavolo',
    autore: 'Magdalena Zofia Kmiecik',
    pagina: 'https://unsplash.com/photos/a-group-of-colored-pencils-sitting-on-top-of-a-white-table-gwHcePJklxk',
  },
  tamburo: {
    file: 'tamburo.jpg',
    alt: 'Mani appoggiate sulla pelle di un tamburo a calice',
    tono: 'terracotta',
    soggetto: 'Mani su un tamburo',
    autore: 'Caleb Toranzo',
    pagina: 'https://unsplash.com/photos/person-tapping-on-traditional-drum-instrument-xD8DPNDYG6E',
  },
}
