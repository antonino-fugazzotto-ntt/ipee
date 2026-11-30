/**
 * Test d'integrazione RLS (punto di test 2 della spec) contro il progetto Supabase reale.
 * Richiede la rete e lo schema + seed già applicati: si lancia con `npm run test:rls`
 * ed è escluso dal `npm test` di default.
 */
import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { CREDENZIALI_DEMO } from '../../src/dati/credenzialiDemo'
import { accedi, esci } from '../../src/dati/accesso'
import { pazienteCorrente, percorsoCorrente } from '../../src/dati/paziente'
import { pianoDiAttivita } from '../../src/dati/pianoDiAttivita'
import { esercizio } from '../../src/dati/esercizio'
import { schedaAnagrafica } from '../../src/dati/schedaAnagrafica'
import { eserciziDelPiano, esercizioInCorso, prossimaSessione, sessioniDelPiano } from '../../src/dati/piano'

const URL = import.meta.env.VITE_SUPABASE_URL
const CHIAVE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Id fissi del seed (`supabase/seed.sql`). */
const GIULIA = {
  credenziali: CREDENZIALI_DEMO[0],
  userId: 'a0000000-0000-4000-8000-000000000001',
  pazienteId: 'b0000000-0000-4000-8000-000000000001',
  percorsoId: 'c0000000-0000-4000-8000-000000000001',
  sessioneId: 'e0000000-0000-4000-8000-000000000101',
  esercizioId: 'f0000000-0000-4000-8000-000000000101',
}
const MARCO = {
  credenziali: CREDENZIALI_DEMO[1],
  userId: 'a0000000-0000-4000-8000-000000000002',
  pazienteId: 'b0000000-0000-4000-8000-000000000002',
  percorsoId: 'c0000000-0000-4000-8000-000000000002',
  sessioneId: 'e0000000-0000-4000-8000-000000000201',
  esercizioId: 'f0000000-0000-4000-8000-000000000201',
}
type Demo = typeof GIULIA

function nuovoClient(): SupabaseClient {
  return createClient(URL, CHIAVE, { auth: { persistSession: false, autoRefreshToken: false } })
}

async function clientAutenticato(demo: Demo): Promise<SupabaseClient> {
  const client = nuovoClient()
  const { error } = await client.auth.signInWithPassword({
    email: demo.credenziali.email,
    password: demo.credenziali.password,
  })
  expect(error, `login di ${demo.credenziali.email}`).toBeNull()
  return client
}

async function righe(client: SupabaseClient, tabella: string, filtro?: [string, string]) {
  let query = client.from(tabella).select('*')
  if (filtro) query = query.eq(filtro[0], filtro[1])
  const { data, error } = await query
  expect(error, `lettura di ${tabella}`).toBeNull()
  return data ?? []
}

describe.each([
  ['Giulia', GIULIA, MARCO],
  ['Marco', MARCO, GIULIA],
])('RLS: %s', (_nome, io: Demo, altro: Demo) => {
  let client: SupabaseClient

  beforeAll(async () => {
    client = await clientAutenticato(io)
  })

  it('legge la propria Scheda anagrafica, il proprio Percorso e le sue 4 Fasi', async () => {
    const pazienti = await righe(client, 'pazienti')
    expect(pazienti.map((p) => p.id)).toEqual([io.pazienteId])
    expect(pazienti[0].user_id).toBe(io.userId)

    const percorsi = await righe(client, 'percorsi')
    expect(percorsi.map((p) => p.id)).toEqual([io.percorsoId])

    const fasi = await righe(client, 'fasi')
    expect(fasi).toHaveLength(4)
    expect(new Set(fasi.map((f) => f.percorso_id))).toEqual(new Set([io.percorsoId]))
  })

  it("non legge nulla dell'altro Paziente, nemmeno chiedendolo per id", async () => {
    expect(await righe(client, 'pazienti', ['id', altro.pazienteId])).toHaveLength(0)
    expect(await righe(client, 'percorsi', ['id', altro.percorsoId])).toHaveLength(0)
    expect(await righe(client, 'fasi', ['percorso_id', altro.percorsoId])).toHaveLength(0)
  })

  it('legge solo le proprie Sessioni ed Esercizi, tutti dentro le proprie Fasi', async () => {
    const fasi = await righe(client, 'fasi')
    const idFasi = new Set(fasi.map((f) => f.id))

    const sessioni = await righe(client, 'sessioni')
    expect(sessioni).toHaveLength(12)
    expect(sessioni.every((s) => idFasi.has(s.fase_id))).toBe(true)
    expect(sessioni.map((s) => s.id)).toContain(io.sessioneId)

    const esercizi = await righe(client, 'esercizi')
    expect(esercizi).toHaveLength(8)
    expect(esercizi.every((e) => idFasi.has(e.fase_id))).toBe(true)
    expect(esercizi.every((e) => Array.isArray(e.istruzioni) && e.istruzioni.length >= 4)).toBe(true)
  })

  it("non legge Sessioni né Esercizi dell'altro Paziente, nemmeno chiedendoli per id", async () => {
    expect(await righe(client, 'sessioni', ['id', altro.sessioneId])).toHaveLength(0)
    expect(await righe(client, 'esercizi', ['id', altro.esercizioId])).toHaveLength(0)
  })

  it("non legge la Scheda anagrafica dell'altro Paziente, né per id né per email", async () => {
    const perId = await client.from('pazienti').select('nome, cognome, email, telefono, citta').eq('id', altro.pazienteId)
    expect(perId.error).toBeNull()
    expect(perId.data).toHaveLength(0)

    const perEmail = await client.from('pazienti').select('*').eq('email', altro.credenziali.email)
    expect(perEmail.error).toBeNull()
    expect(perEmail.data).toHaveLength(0)
  })

  it('legge i cataloghi: 4 Tecniche espressive e 6 Operatori', async () => {
    expect(await righe(client, 'tecniche_espressive')).toHaveLength(4)
    const operatori = await righe(client, 'operatori')
    expect(operatori.map((o) => o.id).sort()).toEqual([
      'chiara-sorrentino',
      'davide-ferraresi',
      'elena-rinaldi',
      'matteo-bellandi',
      'nadia-oliveri',
      'tommaso-vitale',
    ])
  })

  it('non può scrivere nelle tabelle cliniche', async () => {
    const inserimento = await client.from('pazienti').insert({
      user_id: io.userId,
      nome: 'X',
      cognome: 'Y',
      data_nascita: '2000-01-01',
      email: 'x@y.example',
      telefono: '0',
      citta: 'Z',
    })
    expect(inserimento.error).not.toBeNull()

    const modifica = await client.from('fasi').update({ nome: 'Manomessa' }).eq('percorso_id', io.percorsoId)
    expect(modifica.error).not.toBeNull()

    const cancellazione = await client.from('percorsi').delete().eq('id', io.percorsoId)
    expect(cancellazione.error).not.toBeNull()

    const sessione = await client.from('sessioni').update({ luogo: 'Altrove' }).eq('id', io.sessioneId)
    expect(sessione.error).not.toBeNull()
    const esercizio = await client.from('esercizi').delete().eq('id', io.esercizioId)
    expect(esercizio.error).not.toBeNull()
    const operatore = await client.from('operatori').update({ nome: 'Manomesso' }).eq('id', 'elena-rinaldi')
    expect(operatore.error).not.toBeNull()
    const tecnica = await client.from('tecniche_espressive').insert({ id: 'x', nome: 'X', descrizione: 'X' })
    expect(tecnica.error).not.toBeNull()
  })
})

describe('RLS: client anonimo', () => {
  it.each(['pazienti', 'percorsi', 'fasi', 'sessioni', 'esercizi', 'operatori', 'tecniche_espressive'])('non legge nessuna riga di %s', async (tabella) => {
    expect(await righe(nuovoClient(), tabella)).toHaveLength(0)
  })

  it('non può scrivere', async () => {
    const { error } = await nuovoClient().from('fasi').update({ nome: 'Manomessa' }).eq('ordine', 1)
    expect(error).not.toBeNull()
  })
})

describe('livello di accesso ai dati, con login reale', () => {
  afterAll(async () => {
    await esci()
  })

  it('Giulia è all\'inizio del Percorso, in Accoglienza', async () => {
    const esito = await accedi(GIULIA.credenziali.email, GIULIA.credenziali.password)
    expect(esito.ok).toBe(true)

    const paziente = await pazienteCorrente()
    expect(paziente).toMatchObject({ nome: 'Giulia', cognome: 'Ferrante', email: GIULIA.credenziali.email })

    const percorso = await percorsoCorrente()
    expect(percorso?.fasi.map((f) => f.nome)).toEqual([
      'Accoglienza',
      'Laboratori espressivi',
      'Consolidamento',
      'Chiusura',
    ])
    expect(percorso?.faseAttuale?.nome).toBe('Accoglienza')
    expect(percorso?.avanzamento.percentuale).toBeLessThan(15)

    // Giulia è all'inizio: ha una prossima Sessione e un Esercizio in corso.
    const piano = await pianoDiAttivita()
    expect(piano.fasi.map((f) => f.nome)).toEqual([
      'Accoglienza',
      'Laboratori espressivi',
      'Consolidamento',
      'Chiusura',
    ])
    expect(sessioniDelPiano(piano)).toHaveLength(12)
    expect(eserciziDelPiano(piano)).toHaveLength(8)
    expect(prossimaSessione(sessioniDelPiano(piano))).toMatchObject({
      operatore: { nome: expect.any(String) },
      tecnica: { nome: expect.any(String) },
      luogo: expect.any(String),
    })
    expect(esercizioInCorso(eserciziDelPiano(piano))?.istruzioni.length).toBeGreaterThanOrEqual(4)
    await esci()
  })

  it('Marco è a metà del Percorso, nei Laboratori espressivi', async () => {
    const esito = await accedi(MARCO.credenziali.email, MARCO.credenziali.password)
    expect(esito.ok).toBe(true)

    const percorso = await percorsoCorrente()
    expect(percorso?.faseAttuale?.nome).toBe('Laboratori espressivi')
    expect(percorso?.avanzamento.percentuale).toBeGreaterThan(45)
    expect(percorso?.avanzamento.percentuale).toBeLessThan(55)

    // Marco è a metà: ha una prossima Sessione e un Esercizio in corso.
    const piano = await pianoDiAttivita()
    expect(sessioniDelPiano(piano)).toHaveLength(12)
    expect(eserciziDelPiano(piano)).toHaveLength(8)
    expect(prossimaSessione(sessioniDelPiano(piano))).not.toBeNull()
    expect(esercizioInCorso(eserciziDelPiano(piano))).not.toBeNull()
    await esci()
  })

  it("Esercizio e Scheda anagrafica: ognuno vede i propri, mai quelli dell'altro", async () => {
    for (const [io, altro] of [
      [GIULIA, MARCO],
      [MARCO, GIULIA],
    ] as const) {
      const esito = await accedi(io.credenziali.email, io.credenziali.password)
      expect(esito.ok).toBe(true)

      // L'Esercizio proprio arriva con Fase, Tecnica e Sessione collegata.
      const mio = await esercizio(io.esercizioId)
      expect(mio?.esercizio.id).toBe(io.esercizioId)
      expect(mio?.esercizio.istruzioni.length).toBeGreaterThanOrEqual(4)
      expect(mio?.esercizio.tecnica.nome).toEqual(expect.any(String))
      expect(mio?.fase.nome).toEqual(expect.any(String))
      expect(mio?.sessione?.titolo).toEqual(expect.any(String))

      // Quello dell'altro Paziente è "non trovato" (null), non un errore; così anche un id inventato.
      expect(await esercizio(altro.esercizioId)).toBeNull()
      expect(await esercizio('non-un-uuid')).toBeNull()

      const scheda = await schedaAnagrafica()
      expect(scheda?.paziente.id).toBe(io.pazienteId)
      expect(scheda?.paziente.email).toBe(io.credenziali.email)
      expect(scheda?.dataInizioPercorso).toEqual(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/))
      expect(scheda?.operatore).toMatchObject({ nome: expect.any(String), ruolo: expect.any(String) })
      await esci()
    }
  })

  it('con password sbagliata dà un errore in italiano', async () => {
    const esito = await accedi(GIULIA.credenziali.email, 'password-sbagliata')
    expect(esito).toEqual({ ok: false, messaggio: expect.stringMatching(/non sono corrette/i) })
  })
})

// Ticket 05: Conversazioni e Messaggi dell'Assistente -------------------------------------
// Nessun client può cancellare: le righe di prova hanno il prefisso "[test-rls]" e le ripulisce `npm run reseed`.
describe.each([
  ['Giulia', GIULIA, MARCO],
  ['Marco', MARCO, GIULIA],
])('RLS Conversazioni e Messaggi: %s', (_nome, io: Demo, altro: Demo) => {
  let client: SupabaseClient
  let clientAltro: SupabaseClient
  let miaConversazioneId: string
  let altruiConversazioneId: string

  beforeAll(async () => {
    client = await clientAutenticato(io)
    clientAltro = await clientAutenticato(altro)

    const mia = await client
      .from('conversazioni')
      .insert({ paziente_id: io.pazienteId, titolo: `[test-rls] di ${io.credenziali.email}` })
      .select('id')
      .single()
    expect(mia.error).toBeNull()
    miaConversazioneId = mia.data!.id

    const altrui = await clientAltro
      .from('conversazioni')
      .insert({ paziente_id: altro.pazienteId, titolo: `[test-rls] di ${altro.credenziali.email}` })
      .select('id')
      .single()
    expect(altrui.error).toBeNull()
    altruiConversazioneId = altrui.data!.id

    const messaggio = await clientAltro
      .from('messaggi')
      .insert({ conversazione_id: altruiConversazioneId, ruolo: 'paziente', testo: 'Messaggio privato' })
    expect(messaggio.error).toBeNull()
  })

  it('crea e legge le proprie Conversazioni e i propri Messaggi', async () => {
    const messaggio = await client
      .from('messaggi')
      .insert({ conversazione_id: miaConversazioneId, ruolo: 'assistente', testo: 'Ciao', risposta_di_sicurezza: true })
    expect(messaggio.error).toBeNull()

    const conversazioni = await righe(client, 'conversazioni', ['id', miaConversazioneId])
    expect(conversazioni).toHaveLength(1)
    const messaggi = await righe(client, 'messaggi', ['conversazione_id', miaConversazioneId])
    expect(messaggi).toHaveLength(1)
    expect(messaggi[0]).toMatchObject({ ruolo: 'assistente', testo: 'Ciao', risposta_di_sicurezza: true })
  })

  it("non legge le Conversazioni né i Messaggi dell'altro Paziente, nemmeno chiedendoli per id", async () => {
    expect(await righe(client, 'conversazioni', ['id', altruiConversazioneId])).toHaveLength(0)
    expect(await righe(client, 'messaggi', ['conversazione_id', altruiConversazioneId])).toHaveLength(0)

    const tutte = await righe(client, 'conversazioni')
    expect(tutte.every((c) => c.paziente_id === io.pazienteId)).toBe(true)
  })

  it("non inserisce Messaggi in una Conversazione altrui né ne crea a nome dell'altro Paziente", async () => {
    const messaggio = await client
      .from('messaggi')
      .insert({ conversazione_id: altruiConversazioneId, ruolo: 'paziente', testo: 'Intruso' })
    expect(messaggio.error).not.toBeNull()

    const conversazione = await client
      .from('conversazioni')
      .insert({ paziente_id: altro.pazienteId, titolo: '[test-rls] a nome altrui' })
    expect(conversazione.error).not.toBeNull()

    // L'altro Paziente vede ancora solo il suo messaggio.
    expect(await righe(clientAltro, 'messaggi', ['conversazione_id', altruiConversazioneId])).toHaveLength(1)
  })

  it('non modifica né cancella Conversazioni e Messaggi, nemmeno i propri', async () => {
    const modificaConversazione = await client.from('conversazioni').update({ titolo: 'Manomessa' }).eq('id', miaConversazioneId)
    expect(modificaConversazione.error).not.toBeNull()
    const cancellaConversazione = await client.from('conversazioni').delete().eq('id', miaConversazioneId)
    expect(cancellaConversazione.error).not.toBeNull()
    const modificaMessaggio = await client.from('messaggi').update({ testo: 'Manomesso' }).eq('conversazione_id', miaConversazioneId)
    expect(modificaMessaggio.error).not.toBeNull()
    const cancellaMessaggio = await client.from('messaggi').delete().eq('conversazione_id', miaConversazioneId)
    expect(cancellaMessaggio.error).not.toBeNull()
  })
})

describe('RLS Conversazioni e Messaggi: client anonimo', () => {
  // Ad `anon` sono revocati tutti i permessi: la lettura è rifiutata (o, al peggio, vuota).
  it.each(['conversazioni', 'messaggi'])('non legge nessuna riga di %s', async (tabella) => {
    const { data, error } = await nuovoClient().from(tabella).select('*')
    expect(error !== null || (data ?? []).length === 0).toBe(true)
  })

  it('non può inserire', async () => {
    const { error } = await nuovoClient().from('conversazioni').insert({ paziente_id: GIULIA.pazienteId, titolo: '[test-rls] anonimo' })
    expect(error).not.toBeNull()
  })
})
