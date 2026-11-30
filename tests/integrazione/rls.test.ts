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

const URL = import.meta.env.VITE_SUPABASE_URL
const CHIAVE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Id fissi del seed (`supabase/seed.sql`). */
const GIULIA = {
  credenziali: CREDENZIALI_DEMO[0],
  userId: 'a0000000-0000-4000-8000-000000000001',
  pazienteId: 'b0000000-0000-4000-8000-000000000001',
  percorsoId: 'c0000000-0000-4000-8000-000000000001',
}
const MARCO = {
  credenziali: CREDENZIALI_DEMO[1],
  userId: 'a0000000-0000-4000-8000-000000000002',
  pazienteId: 'b0000000-0000-4000-8000-000000000002',
  percorsoId: 'c0000000-0000-4000-8000-000000000002',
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
  })
})

describe('RLS: client anonimo', () => {
  it.each(['pazienti', 'percorsi', 'fasi'])('non legge nessuna riga di %s', async (tabella) => {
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
    await esci()
  })

  it('Marco è a metà del Percorso, nei Laboratori espressivi', async () => {
    const esito = await accedi(MARCO.credenziali.email, MARCO.credenziali.password)
    expect(esito.ok).toBe(true)

    const percorso = await percorsoCorrente()
    expect(percorso?.faseAttuale?.nome).toBe('Laboratori espressivi')
    expect(percorso?.avanzamento.percentuale).toBeGreaterThan(45)
    expect(percorso?.avanzamento.percentuale).toBeLessThan(55)
    await esci()
  })

  it('con password sbagliata dà un errore in italiano', async () => {
    const esito = await accedi(GIULIA.credenziali.email, 'password-sbagliata')
    expect(esito).toEqual({ ok: false, messaggio: expect.stringMatching(/non sono corrette/i) })
  })
})
