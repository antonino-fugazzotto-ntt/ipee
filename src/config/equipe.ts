/**
 * Équipe dell'Istituto (fittizia): FONTE UNICA degli Operatori.
 * Il ticket 03 semina gli stessi Operatori nel database: gli `id` (slug) sono
 * stabili e non vanno rinominati. Tutti i nomi sono inventati.
 */
import type { FotoId } from './foto'
import type { TecnicaId } from './metodo'

export interface Operatore {
  /** Slug stabile: chiave dell'Operatore anche nel database */
  id: string
  nome: string
  ruolo: string
  /** Tecnica espressiva che conduce */
  tecnica: TecnicaId
  bio: string
  /** Fotografia di dettaglio (mai un volto) che accompagna la scheda in Équipe */
  foto: FotoId
}

export const EQUIPE: readonly Operatore[] = [
  {
    id: 'elena-rinaldi',
    nome: 'Elena Rinaldi',
    ruolo: 'Direttrice e coordinatrice dei Percorsi IPEE',
    tecnica: 'scrittura',
    bio: "Psicologa, ha fondato l'Istituto Aurora. Segue la costruzione di ogni Percorso IPEE e conduce le Sessioni di scrittura espressiva, convinta che una frase scritta piano valga più di cento dette in fretta.",
    foto: 'scrittura',
  },
  {
    id: 'matteo-bellandi',
    nome: 'Matteo Bellandi',
    ruolo: 'Operatore espressivo',
    tecnica: 'arte',
    bio: "Pittore ed educatore, lavora con colore, segno e collage. Nelle sue Sessioni non conta saper disegnare: conta il gesto, e quello che il gesto lascia sulla carta.",
    foto: 'mani-colore',
  },
  {
    id: 'chiara-sorrentino',
    nome: 'Chiara Sorrentino',
    ruolo: 'Operatrice espressiva',
    tecnica: 'musica',
    bio: "Musicista e pianista, conduce Sessioni di musica e ritmo individuali e di gruppo. Parte dall'ascolto del respiro e dei passi, per arrivare a un suono che appartiene a chi lo produce.",
    foto: 'pianoforte',
  },
  {
    id: 'davide-ferraresi',
    nome: 'Davide Ferraresi',
    ruolo: 'Operatore espressivo',
    tecnica: 'teatro',
    bio: "Attore e regista, guida i gruppi di teatro e drammatizzazione. Costruisce con pazienza uno spazio in cui provare un gesto nuovo, una voce diversa, senza il peso di dover essere bravi.",
    foto: 'teatro',
  },
  {
    id: 'nadia-oliveri',
    nome: 'Nadia Oliveri',
    ruolo: 'Operatrice espressiva e psicologa',
    tecnica: 'arte',
    bio: "Si occupa del lavoro sulla materia: argilla, carta, tessuti. Affianca Matteo nei gruppi di arte e disegno e cura gli Esercizi da svolgere a casa con carta e matite.",
    foto: 'argilla',
  },
  {
    id: 'tommaso-vitale',
    nome: 'Tommaso Vitale',
    ruolo: 'Operatore espressivo ed educatore',
    tecnica: 'musica',
    bio: "Percussionista, conduce le Sessioni di ritmo con tamburi e strumenti semplici. Lavora spesso con gruppi di adolescenti e giovani adulti, dove il ritmo comune rompe il ghiaccio più in fretta delle parole.",
    foto: 'tamburo',
  },
]

export function operatoriDellaTecnica(tecnica: TecnicaId): Operatore[] {
  return EQUIPE.filter((o) => o.tecnica === tecnica)
}

export function iniziali(nome: string): string {
  return nome
    .split(/\s+/)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase()
}
