/** Adattatore REST di Gemini, con un `fetch` finto: formato della richiesta e della risposta. */
import { creaClienteGemini, MODELLO_GEMINI_DEFAULT } from '../../supabase/functions/_shared/assistente/clienteGemini.ts'
import { mappaPiano } from '../../supabase/functions/_shared/assistente/repositorioSupabase.ts'

const RICHIESTA = {
  istruzioniDiSistema: 'Sei un Assistente.',
  contenuti: [
    { ruolo: 'user' as const, testo: 'Ciao' },
    { ruolo: 'model' as const, testo: 'Ciao a te' },
    { ruolo: 'user' as const, testo: 'Come stai?' },
  ],
}

function fetchFinto(corpo: unknown, stato = 200) {
  const chiamate: { url: string; init: RequestInit }[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    chiamate.push({ url, init })
    return new Response(JSON.stringify(corpo), { status: stato })
  }) as unknown as typeof fetch
  return { fetchImpl, chiamate }
}

describe('cliente Gemini', () => {
  it('chiama il modello di default con la chiave nell\'intestazione e il formato generateContent', async () => {
    const { fetchImpl, chiamate } = fetchFinto({ candidates: [{ content: { parts: [{ text: 'Bene, grazie.' }] } }] })

    const testo = await creaClienteGemini({ chiaveApi: 'chiave-di-prova', fetchImpl }).genera(RICHIESTA)

    expect(testo).toBe('Bene, grazie.')
    expect(chiamate[0].url).toBe(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODELLO_GEMINI_DEFAULT}:generateContent`,
    )
    expect(chiamate[0].url).not.toContain('chiave-di-prova')
    expect((chiamate[0].init.headers as Record<string, string>)['x-goog-api-key']).toBe('chiave-di-prova')
    const corpo = JSON.parse(chiamate[0].init.body as string)
    expect(corpo.systemInstruction.parts[0].text).toBe('Sei un Assistente.')
    expect(corpo.contents.map((c: { role: string }) => c.role)).toEqual(['user', 'model', 'user'])
    expect(corpo.contents[2].parts[0].text).toBe('Come stai?')
  })

  it('usa il modello indicato da GEMINI_MODEL', async () => {
    const { fetchImpl, chiamate } = fetchFinto({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] })
    await creaClienteGemini({ chiaveApi: 'k', modello: 'gemini-3.6-flash', fetchImpl }).genera(RICHIESTA)
    expect(chiamate[0].url).toContain('/models/gemini-3.6-flash:generateContent')
  })

  it('unisce le parti di testo e scarta i pensieri del modello', async () => {
    const { fetchImpl } = fetchFinto({
      candidates: [{ content: { parts: [{ text: 'ragiono…', thought: true }, { text: 'Prima parte. ' }, { text: 'Seconda.' }] } }],
    })
    expect(await creaClienteGemini({ chiaveApi: 'k', fetchImpl }).genera(RICHIESTA)).toBe('Prima parte. Seconda.')
  })

  it.each([
    ['la chiave manca', { chiaveApi: undefined }, { candidates: [] }, 200],
    ['la risposta è un errore HTTP', { chiaveApi: 'k' }, { error: { message: 'quota' } }, 429],
    ['la richiesta è bloccata', { chiaveApi: 'k' }, { promptFeedback: { blockReason: 'SAFETY' } }, 200],
    ['non c\'è testo', { chiaveApi: 'k' }, { candidates: [{ finishReason: 'MAX_TOKENS' }] }, 200],
  ])('lancia un errore quando %s', async (_caso, opzioni, corpo, stato) => {
    const { fetchImpl } = fetchFinto(corpo, stato)
    await expect(creaClienteGemini({ ...opzioni, fetchImpl }).genera(RICHIESTA)).rejects.toThrow()
  })
})

describe('repository: dalle righe del database al Piano del prompt', () => {
  it('mappa Fasi, Sessioni ed Esercizi con Operatore e Tecnica', () => {
    const piano = mappaPiano([
      {
        ordine: 1,
        nome: 'Accoglienza',
        descrizione: 'd',
        data_inizio: '2026-11-25',
        data_fine: '2026-12-15',
        sessioni: [
          {
            titolo: 'S',
            inizio: '2026-12-03T10:00:00Z',
            durata_minuti: 60,
            luogo: 'Sala',
            modalita: 'gruppo',
            descrizione: 'ds',
            operatore: { nome: 'Elena Rinaldi', ruolo: 'Psicologa' },
            tecnica: { nome: 'Teatro e drammatizzazione' },
          },
        ],
        esercizi: [
          {
            id: 'e1',
            titolo: 'E',
            obiettivo: 'o',
            materiali: 'm',
            durata_minuti: 10,
            istruzioni: ['uno', 'due'],
            assegnato_il: '2026-11-26',
            scadenza: '2026-12-02',
            tecnica: { nome: 'Scrittura espressiva' },
          },
        ],
      },
    ])
    expect(piano.fasi[0]).toMatchObject({
      nome: 'Accoglienza',
      dataInizio: '2026-11-25',
      sessioni: [{ durataMinuti: 60, tecnica: 'Teatro e drammatizzazione', operatore: { nome: 'Elena Rinaldi' } }],
      esercizi: [{ id: 'e1', istruzioni: ['uno', 'due'], tecnica: 'Scrittura espressiva', scadenza: '2026-12-02' }],
    })
  })
})
