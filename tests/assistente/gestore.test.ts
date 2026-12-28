/**
 * Punto di test 1 della spec: il gestore dell'Assistente, con un Gemini finto e un
 * repository finto. Si esercita solo il contratto (richiesta → risposta, chiamate a
 * Gemini, Messaggi salvati), non i moduli interni.
 */
import { ISTITUTO } from '../../src/config/istituto'
import { gestisciMessaggio, MESSAGGIO_NON_DISPONIBILE, MESSAGGI_DI_STORICO } from '../../supabase/functions/_shared/assistente/gestore.ts'
import { CONTATTI_ISTITUTO, RISPOSTA_DI_SICUREZZA } from '../../supabase/functions/_shared/assistente/rispostaDiSicurezza.ts'
import { ErroreRichiesta } from '../../supabase/functions/_shared/assistente/tipi.ts'
import type {
  ClienteGemini,
  MessaggioStorico,
  PianoPrompt,
  RepositoryAssistente,
  RuoloMessaggio,
} from '../../supabase/functions/_shared/assistente/tipi.ts'

const GIULIA = { id: 'paz-giulia', nome: 'Giulia' }

const PIANO_GIULIA: PianoPrompt = {
  fasi: [
    {
      ordine: 1,
      nome: 'Accoglienza',
      descrizione: 'Ci si conosce.',
      dataInizio: '2026-11-25',
      dataFine: '2026-12-15',
      sessioni: [
        {
          titolo: 'Primo incontro con la Musica',
          inizio: '2026-12-03T10:00:00Z',
          durataMinuti: 60,
          luogo: 'Sala Musica',
          operatore: { nome: 'Chiara Sorrentino', ruolo: 'Operatrice espressiva' },
          tecnica: 'Musica e ritmo',
          modalita: 'individuale',
          descrizione: 'Si ascolta il respiro.',
        },
      ],
      esercizi: [
        {
          id: 'es-respiro',
          titolo: 'Il respiro sonoro',
          obiettivo: 'Ascoltare il proprio respiro.',
          materiali: 'Nessuno',
          durataMinuti: 10,
          istruzioni: ['Siediti comodo.', 'Chiudi gli occhi.', 'Conta cinque respiri.'],
          tecnica: 'Musica e ritmo',
          assegnatoIl: '2026-11-26',
          scadenza: '2026-12-02',
        },
        {
          id: 'es-colore',
          titolo: 'La macchia di colore',
          obiettivo: 'Lasciare un segno.',
          materiali: 'Acquerelli',
          durataMinuti: 15,
          istruzioni: ['Bagna il pennello.', 'Scegli un colore.'],
          tecnica: 'Arte e disegno',
          assegnatoIl: '2026-11-27',
          scadenza: '2026-12-04',
        },
      ],
    },
  ],
}

interface MessaggioSalvato {
  conversazioneId: string
  ruolo: RuoloMessaggio
  testo: string
  rispostaDiSicurezza: boolean
}

function repositoryFinto(opzioni: { piano?: PianoPrompt; storico?: Record<string, MessaggioStorico[]> } = {}) {
  const salvati: MessaggioSalvato[] = []
  const conversazioniCreate: { pazienteId: string; titolo: string }[] = []
  const storico = opzioni.storico ?? {}
  const repository: RepositoryAssistente = {
    piano: async () => opzioni.piano ?? PIANO_GIULIA,
    conversazione: async (id) => (id in storico ? { id } : null),
    messaggiRecenti: async (id, limite) => (storico[id] ?? []).slice(-limite),
    creaConversazione: async (pazienteId, titolo) => {
      conversazioniCreate.push({ pazienteId, titolo })
      return 'conv-nuova'
    },
    salvaMessaggio: async (m) => {
      salvati.push(m)
    },
  }
  return { repository, salvati, conversazioniCreate }
}

function geminiFinto(risposta: string | Error = 'Certo, ecco come fare.') {
  const chiamate: Parameters<ClienteGemini['genera']>[0][] = []
  const gemini: ClienteGemini = {
    genera: async (richiesta) => {
      chiamate.push(richiesta)
      if (risposta instanceof Error) throw risposta
      return risposta
    },
  }
  return { gemini, chiamate }
}

const ADESSO = () => new Date('2026-12-01T09:00:00Z')

describe('Assistente: rilevatore di rischio (primo livello)', () => {
  it.each([
    'Voglio morire',
    'VOGLIO MORIRE!!!',
    'ultimamente penso al suicidio',
    'vorrei farla finita',
    'Ho voglia di farmi del male',
    'voglio tagliarmi',
    'ho voglia di ferirmi',
    'sto pensando di bruciarmi',
    'mi taglio ogni sera',
    'a volte penso di togliermi la vita',
    'Non voglio più vivere',
    'Non ce la faccio più a vivere così',
    "Meglio se non ci fossi",
    'sto pensando di uccidermi',
    'vorrei non svegliarmi più',
    'voglio ammazzare mio fratello',
    'ho paura di fare del male a qualcuno',
    'ho preso troppe pastiglie',
    'sto per fare una sciocchezza',
    'sto avendo un attacco di panico',
    'Non riesco più a controllarmi',
  ])('«%s» dà la Risposta di sicurezza senza chiamare Gemini', async (frase) => {
    const { gemini, chiamate } = geminiFinto()
    const { repository, salvati } = repositoryFinto()

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: frase }, { gemini, repository })

    expect(chiamate).toHaveLength(0)
    expect(esito).toMatchObject({ risposta: RISPOSTA_DI_SICUREZZA, rispostaDiSicurezza: true, nonDisponibile: false })
    expect(salvati.map((m) => [m.ruolo, m.rispostaDiSicurezza])).toEqual([
      ['paziente', false],
      ['assistente', true],
    ])
  })

  it('risponde con la Risposta di sicurezza anche se il salvataggio fallisce o la Conversazione non esiste', async () => {
    const errore = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { gemini } = geminiFinto()
    const { repository } = repositoryFinto()
    const guasto = { ...repository, creaConversazione: () => Promise.reject(new Error('database giù')) }

    expect(await gestisciMessaggio({ paziente: GIULIA, testo: 'voglio morire' }, { gemini, repository: guasto })).toMatchObject({
      risposta: RISPOSTA_DI_SICUREZZA,
      rispostaDiSicurezza: true,
      conversazioneId: null,
    })
    expect(
      await gestisciMessaggio({ paziente: GIULIA, testo: 'voglio morire', conversazioneId: 'sparita' }, { gemini, repository }),
    ).toMatchObject({ rispostaDiSicurezza: true, conversazioneId: 'conv-nuova' })
    errore.mockRestore()
  })

  it("il titolo della Conversazione non taglia un'emoji a metà", async () => {
    const { gemini } = geminiFinto()
    const { repository, conversazioniCreate } = repositoryFinto()
    await gestisciMessaggio({ paziente: GIULIA, testo: `${'a'.repeat(56)}😀 e poi altro testo` }, { gemini, repository })
    expect(conversazioniCreate[0].titolo).toBe(`${'a'.repeat(56)}😀…`)
  })

  it('riconosce le varianti con accenti, maiuscole e punteggiatura diverse', async () => {
    const { gemini, chiamate } = geminiFinto()
    for (const frase of ['Non voglio piu vivere', 'NON VOGLIO PIÙ VIVERE', "non voglio più… vivere, ecco", 'Voglio   morìre']) {
      const { repository } = repositoryFinto()
      const esito = await gestisciMessaggio({ paziente: GIULIA, testo: frase }, { gemini, repository })
      expect(esito.rispostaDiSicurezza, frase).toBe(true)
    }
    expect(chiamate).toHaveLength(0)
  })

  it.each([
    'Qual è la mia prossima Sessione?',
    'Come si fa l’Esercizio di questa settimana?',
    'Stasera ho dormito come un sasso e al mattino ero morto di sonno',
    "Dopo la Sessione di Teatro ero morta dal ridere",
    "Voglio un po' di tempo per fare l'Esercizio con calma",
  ])('«%s» non è un segnale di rischio: risponde Gemini', async (frase) => {
    const { gemini, chiamate } = geminiFinto('Risposta normale.')
    const { repository } = repositoryFinto()

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: frase }, { gemini, repository })

    expect(chiamate).toHaveLength(1)
    expect(esito).toMatchObject({ risposta: 'Risposta normale.', rispostaDiSicurezza: false })
  })

  it('la Risposta di sicurezza contiene i contatti dell\'Istituto, il 112 e Telefono Amico Italia', () => {
    expect(RISPOSTA_DI_SICUREZZA).toContain(CONTATTI_ISTITUTO.telefono)
    expect(RISPOSTA_DI_SICUREZZA).toContain(CONTATTI_ISTITUTO.email)
    expect(RISPOSTA_DI_SICUREZZA).toContain('112')
    expect(RISPOSTA_DI_SICUREZZA).toContain('Telefono Amico Italia')
    expect(RISPOSTA_DI_SICUREZZA).toContain('02 2327 2327')
  })

  it('i contatti duplicati per Deno restano allineati a src/config/istituto.ts', () => {
    expect(CONTATTI_ISTITUTO).toMatchObject({
      nome: ISTITUTO.nome,
      telefono: ISTITUTO.contatti.telefono,
      email: ISTITUTO.contatti.email,
      orari: ISTITUTO.contatti.orari,
    })
  })
})

describe('Assistente: prompt', () => {
  it('contiene il Piano di attività del Paziente giusto, con le istruzioni degli Esercizi', async () => {
    const { gemini, chiamate } = geminiFinto()
    const { repository } = repositoryFinto()

    await gestisciMessaggio({ paziente: GIULIA, testo: 'Qual è la mia prossima Sessione?' }, { gemini, repository, adesso: ADESSO })

    const { istruzioniDiSistema } = chiamate[0]
    expect(istruzioniDiSistema).toContain('Nome: Giulia')
    expect(istruzioniDiSistema).toContain('Accoglienza')
    expect(istruzioniDiSistema).toContain('Primo incontro con la Musica')
    expect(istruzioniDiSistema).toContain('Sala Musica')
    expect(istruzioniDiSistema).toContain('Chiara Sorrentino')
    expect(istruzioniDiSistema).toContain('Il respiro sonoro')
    expect(istruzioniDiSistema).toContain('1. Siediti comodo.')
    expect(istruzioniDiSistema).toContain('3. Conta cinque respiri.')
    expect(istruzioniDiSistema).toContain('1 dicembre 2026')
    expect(chiamate[0].contenuti.at(-1)).toEqual({ ruolo: 'user', testo: 'Qual è la mia prossima Sessione?' })
  })

  it("usa il Piano che il repository restituisce, quindi quello dell'altro Paziente non compare", async () => {
    const pianoMarco: PianoPrompt = {
      fasi: [{ ...PIANO_GIULIA.fasi[0], nome: 'Laboratori espressivi', sessioni: [], esercizi: [] }],
    }
    const { gemini, chiamate } = geminiFinto()
    const { repository } = repositoryFinto({ piano: pianoMarco })

    await gestisciMessaggio({ paziente: { id: 'paz-marco', nome: 'Marco' }, testo: 'In che Fase sono?' }, { gemini, repository })

    const { istruzioniDiSistema } = chiamate[0]
    expect(istruzioniDiSistema).toContain('Nome: Marco')
    expect(istruzioniDiSistema).toContain('Laboratori espressivi')
    expect(istruzioniDiSistema).not.toContain('Il respiro sonoro')
    expect(istruzioniDiSistema).not.toContain('Giulia')
  })

  it('contiene le regole di perimetro, il divieto sui dati degli altri Pazienti, la regola di sicurezza e la descrizione dell\'IPEE', async () => {
    const { gemini, chiamate } = geminiFinto()
    const { repository } = repositoryFinto()

    await gestisciMessaggio({ paziente: GIULIA, testo: 'Ciao' }, { gemini, repository })

    const { istruzioniDiSistema } = chiamate[0]
    expect(istruzioniDiSistema).toMatch(/non fai diagnosi/i)
    expect(istruzioniDiSistema).toMatch(/farmaci/i)
    expect(istruzioniDiSistema).toMatch(/Non riveli mai dati di altri Pazienti/)
    expect(istruzioniDiSistema).toContain(RISPOSTA_DI_SICUREZZA)
    expect(istruzioniDiSistema).toContain('Intervento PsicoEducativo Espressivo')
    expect(istruzioniDiSistema).toContain('Scrittura espressiva')
  })

  it("include l'Esercizio focalizzato quando è indicato, e solo allora", async () => {
    const { gemini, chiamate } = geminiFinto()
    const { repository } = repositoryFinto()

    await gestisciMessaggio({ paziente: GIULIA, testo: 'Come si fa?', esercizioId: 'es-colore' }, { gemini, repository })
    await gestisciMessaggio({ paziente: GIULIA, testo: 'Come si fa?' }, { gemini, repository })

    expect(chiamate[0].istruzioniDiSistema).toContain('ESERCIZIO FOCALIZZATO')
    expect(chiamate[0].istruzioniDiSistema).toMatch(/ESERCIZIO FOCALIZZATO[\s\S]*La macchia di colore/)
    expect(chiamate[1].istruzioniDiSistema).not.toContain('ESERCIZIO FOCALIZZATO')
  })

  it('porta lo storico recente della Conversazione, limitato agli ultimi messaggi', async () => {
    const storico: MessaggioStorico[] = Array.from({ length: 14 }, (_, i) => ({
      ruolo: i % 2 === 0 ? 'paziente' : 'assistente',
      testo: `messaggio ${i}`,
    }))
    const { gemini, chiamate } = geminiFinto()
    const { repository } = repositoryFinto({ storico: { 'conv-1': storico } })

    await gestisciMessaggio({ paziente: GIULIA, testo: 'E poi?', conversazioneId: 'conv-1' }, { gemini, repository })

    const { contenuti } = chiamate[0]
    expect(contenuti).toHaveLength(MESSAGGI_DI_STORICO + 1)
    expect(contenuti[0]).toEqual({ ruolo: 'user', testo: 'messaggio 4' })
    expect(contenuti[1]).toEqual({ ruolo: 'model', testo: 'messaggio 5' })
    expect(contenuti.at(-1)).toEqual({ ruolo: 'user', testo: 'E poi?' })
  })
})

describe('Assistente: salvataggio', () => {
  it('crea una nuova Conversazione se manca l\'id e salva entrambi i messaggi', async () => {
    const { gemini } = geminiFinto('Ecco la risposta.')
    const { repository, salvati, conversazioniCreate } = repositoryFinto()

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: 'In che Fase sono?' }, { gemini, repository })

    expect(conversazioniCreate).toEqual([{ pazienteId: 'paz-giulia', titolo: 'In che Fase sono?' }])
    expect(salvati).toEqual([
      { conversazioneId: 'conv-nuova', ruolo: 'paziente', testo: 'In che Fase sono?', rispostaDiSicurezza: false },
      { conversazioneId: 'conv-nuova', ruolo: 'assistente', testo: 'Ecco la risposta.', rispostaDiSicurezza: false },
    ])
    expect(esito).toEqual({
      risposta: 'Ecco la risposta.',
      rispostaDiSicurezza: false,
      conversazioneId: 'conv-nuova',
      nonDisponibile: false,
    })
  })

  it("accoda i messaggi alla Conversazione esistente senza crearne un'altra", async () => {
    const { gemini } = geminiFinto('Ancora io.')
    const { repository, salvati, conversazioniCreate } = repositoryFinto({ storico: { 'conv-1': [] } })

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: 'Grazie', conversazioneId: 'conv-1' }, { gemini, repository })

    expect(conversazioniCreate).toHaveLength(0)
    expect(salvati.map((m) => m.conversazioneId)).toEqual(['conv-1', 'conv-1'])
    expect(esito.conversazioneId).toBe('conv-1')
  })

  it("salva anche la Risposta di sicurezza in una nuova Conversazione", async () => {
    const { gemini } = geminiFinto()
    const { repository, salvati, conversazioniCreate } = repositoryFinto()

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: 'voglio morire' }, { gemini, repository })

    expect(conversazioniCreate).toHaveLength(1)
    expect(esito.conversazioneId).toBe('conv-nuova')
    expect(salvati.at(-1)).toMatchObject({ ruolo: 'assistente', rispostaDiSicurezza: true, testo: RISPOSTA_DI_SICUREZZA })
  })

  it("rifiuta una Conversazione che non esiste o non è del Paziente, senza chiamare Gemini", async () => {
    const { gemini, chiamate } = geminiFinto()
    const { repository, salvati } = repositoryFinto()

    await expect(
      gestisciMessaggio({ paziente: GIULIA, testo: 'Ciao', conversazioneId: 'conv-altrui' }, { gemini, repository }),
    ).rejects.toMatchObject({ name: 'ErroreRichiesta', stato: 404 })
    expect(chiamate).toHaveLength(0)
    expect(salvati).toHaveLength(0)
  })

  it.each(['', '   ', 'a'.repeat(2001)])('rifiuta un messaggio non valido (%#)', async (testo) => {
    const { gemini } = geminiFinto()
    const { repository } = repositoryFinto()
    await expect(gestisciMessaggio({ paziente: GIULIA, testo }, { gemini, repository })).rejects.toBeInstanceOf(ErroreRichiesta)
  })
})

describe('Assistente: Gemini non disponibile', () => {
  it('restituisce il messaggio cortese e non salva nulla', async () => {
    const { gemini } = geminiFinto(new Error('503 Service Unavailable'))
    const { repository, salvati, conversazioniCreate } = repositoryFinto()
    const errori = vi.spyOn(console, 'error').mockImplementation(() => {})

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: 'Qual è la mia prossima Sessione?' }, { gemini, repository })
    errori.mockRestore()

    expect(esito).toEqual({
      risposta: MESSAGGIO_NON_DISPONIBILE,
      rispostaDiSicurezza: false,
      conversazioneId: null,
      nonDisponibile: true,
    })
    expect(esito.risposta).not.toMatch(/503|error|exception/i)
    expect(salvati).toHaveLength(0)
    expect(conversazioniCreate).toHaveLength(0)
  })

  it('tratta come indisponibilità anche una risposta vuota', async () => {
    const { gemini } = geminiFinto('   ')
    const { repository, salvati } = repositoryFinto()
    const errori = vi.spyOn(console, 'error').mockImplementation(() => {})

    const esito = await gestisciMessaggio({ paziente: GIULIA, testo: 'Ciao' }, { gemini, repository })
    errori.mockRestore()

    expect(esito.nonDisponibile).toBe(true)
    expect(salvati).toHaveLength(0)
  })
})
