/**
 * Credenziali dei Pazienti fittizi creati da `supabase/seed.sql`. Sono dati di
 * prova, mostrati sulla pagina di accesso e usati dai test d'integrazione.
 */
export interface CredenzialiDemo {
  nome: string
  email: string
  password: string
  /** In che punto del Percorso IPEE si trova il Paziente fittizio. */
  situazione: string
}

export const CREDENZIALI_DEMO: readonly CredenzialiDemo[] = [
  {
    nome: 'Giulia Ferrante',
    email: 'giulia.demo@istitutoaurora.example',
    password: 'aurora-giulia-2026',
    situazione: "All'inizio del Percorso IPEE, in Accoglienza",
  },
  {
    nome: 'Marco Bellini',
    email: 'marco.demo@istitutoaurora.example',
    password: 'aurora-marco-2026',
    situazione: 'A metà del Percorso IPEE, nei Laboratori espressivi',
  },
]
