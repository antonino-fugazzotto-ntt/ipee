import { fetchConControlloSessione } from '../src/dati/fetchSessione'
import { onFineSessione } from '../src/dati/fineSessione'
import type { MotivoFineSessione } from '../src/dati/fineSessione'
import { inviaMessaggio } from '../src/dati/assistente'
import { sessioneCorrente } from '../src/dati/accesso'
import { riarmaScadenza, supabase } from '../src/dati/supabase'

const URL_PROGETTO = 'https://progetto.supabase.co'

function risposta(status: number): Response {
  return new Response('{}', { status, headers: { 'Content-Type': 'application/json' } })
}

describe('fetch che controlla la sessione', () => {
  it.each([
    ['la funzione Assistente', `${URL_PROGETTO}/functions/v1/assistente`],
    ['una lettura dei dati', `${URL_PROGETTO}/rest/v1/conversazioni?select=id`],
  ])('un 401 da %s segnala la scadenza e restituisce comunque la risposta', async (_nome, indirizzo) => {
    const allaScadenza = vi.fn()
    const base = vi.fn().mockResolvedValue(risposta(401))
    const risp = await fetchConControlloSessione(base, allaScadenza)(indirizzo)
    expect(allaScadenza).toHaveBeenCalledTimes(1)
    expect(risp.status).toBe(401)
  })

  it('non segnala nulla per risposte buone, per il 403 e per gli errori di login', async () => {
    const allaScadenza = vi.fn()
    const base = vi.fn()
    const f = fetchConControlloSessione(base, allaScadenza)

    base.mockResolvedValue(risposta(200))
    await f(`${URL_PROGETTO}/rest/v1/conversazioni`)
    base.mockResolvedValue(risposta(403))
    await f(`${URL_PROGETTO}/rest/v1/conversazioni`)
    // Un 401 dell'autenticazione è un errore di accesso, non una sessione scaduta.
    base.mockResolvedValue(risposta(401))
    await f(`${URL_PROGETTO}/auth/v1/token?grant_type=password`)

    expect(allaScadenza).not.toHaveBeenCalled()
  })

  it("riconosce l'indirizzo anche quando la richiesta è un oggetto Request o URL", async () => {
    const allaScadenza = vi.fn()
    const f = fetchConControlloSessione(vi.fn().mockResolvedValue(risposta(401)), allaScadenza)
    await f(new URL(`${URL_PROGETTO}/functions/v1/assistente`))
    await f(new Request(`${URL_PROGETTO}/rest/v1/messaggi`))
    expect(allaScadenza).toHaveBeenCalledTimes(2)
  })
})

describe('sessione scaduta nel livello dati', () => {
  const motivi: MotivoFineSessione[] = []
  let smetti: () => void

  beforeEach(() => {
    motivi.length = 0
    smetti = onFineSessione((m) => motivi.push(m))
    riarmaScadenza()
  })

  afterEach(() => {
    smetti()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it("se l'Assistente risponde 401 la scadenza è annunciata una volta e la sessione si chiude in locale", async () => {
    const chiusura = vi.spyOn(supabase.auth, 'signOut').mockResolvedValue({ error: null })
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response('{"errore":"Accesso richiesto."}', { status: 401 })))

    await expect(inviaMessaggio({ testo: 'Ciao' })).rejects.toThrow()
    await expect(inviaMessaggio({ testo: 'Ciao ancora' })).rejects.toThrow()

    expect(motivi).toEqual(['scaduta'])
    expect(chiusura).toHaveBeenCalledTimes(1)
    expect(chiusura).toHaveBeenCalledWith({ scope: 'local' })
  })

  const sessione = { user: { id: 'u1', email: 'giulia@example.test' } }

  it("all'avvio verifica la sessione salvata con getUser, e se è rifiutata la dichiara scaduta", async () => {
    vi.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: sessione }, error: null } as never)
    const lettura = vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
      data: { user: null },
      error: { name: 'AuthApiError', status: 403, code: 'session_not_found', message: 'Session from session_id claim in JWT does not exist' },
    } as never)
    const chiusura = vi.spyOn(supabase.auth, 'signOut').mockResolvedValue({ error: null })

    expect(await sessioneCorrente()).toBeNull()

    expect(lettura).toHaveBeenCalledTimes(1)
    expect(motivi).toEqual(['scaduta'])
    expect(chiusura).toHaveBeenCalledWith({ scope: 'local' })
  })

  it("all'avvio con una sessione valida la restituisce", async () => {
    vi.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: sessione }, error: null } as never)
    vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({ data: { user: sessione.user }, error: null } as never)

    expect(await sessioneCorrente()).toEqual({ userId: 'u1', email: 'giulia@example.test' })
    expect(motivi).toEqual([])
  })

  it('un errore di rete durante la verifica non toglie l\'accesso', async () => {
    vi.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: sessione }, error: null } as never)
    vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
      data: { user: null },
      error: { name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' },
    } as never)

    expect(await sessioneCorrente()).toEqual({ userId: 'u1', email: 'giulia@example.test' })
    expect(motivi).toEqual([])
  })

  it('senza sessione salvata non interroga il servizio', async () => {
    vi.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: null }, error: null } as never)
    const lettura = vi.spyOn(supabase.auth, 'getUser')

    expect(await sessioneCorrente()).toBeNull()
    expect(lettura).not.toHaveBeenCalled()
  })
})
