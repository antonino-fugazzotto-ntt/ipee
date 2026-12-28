import { ATTESA_SICUREZZA_MS, inviaMessaggio, messaggi } from '../src/dati/assistente'
import { ATTESA_ASSISTENTE_MS, ATTESA_MASSIMA_MS, fetchConTempo } from '../src/dati/fetchConTempo'
import { supabase } from '../src/dati/supabase'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** Una rete che non risponde mai, ma rispetta l'annullamento. */
const reteMuta: typeof fetch = (_richiesta, opzioni) =>
  new Promise((_, rifiuta) => opzioni!.signal!.addEventListener('abort', () => rifiuta(new DOMException('annullata', 'AbortError'))))

describe('tempo massimo delle richieste', () => {
  it.each([
    ['https://x.supabase.co/rest/v1/pazienti', ATTESA_MASSIMA_MS],
    ['https://x.supabase.co/functions/v1/assistente', ATTESA_ASSISTENTE_MS],
  ])('%s si interrompe dopo %i ms', async (url, attesa) => {
    vi.useFakeTimers()
    const fine = vi.fn()
    fetchConTempo(reteMuta)(url).catch(fine)
    await vi.advanceTimersByTimeAsync(attesa - 1)
    expect(fine).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(fine).toHaveBeenCalledOnce()
  })

  it("rispetta l'annullamento chiesto da chi chiama", async () => {
    const controllo = new AbortController()
    const richiesta = fetchConTempo(reteMuta)('https://x.supabase.co/rest/v1/fasi', { signal: controllo.signal })
    controllo.abort()
    await expect(richiesta).rejects.toThrow('annullata')
  })
})

describe('Risposta di sicurezza senza servizio', () => {
  const invoca = (risposta: () => Promise<unknown>) =>
    vi.spyOn(supabase.functions, 'invoke').mockImplementation(risposta as never)

  it('arriva anche senza rete', async () => {
    invoca(async () => {
      throw new Error('offline')
    })
    expect(await inviaMessaggio({ testo: 'voglio morire', conversazioneId: 'c1' })).toMatchObject({
      rispostaDiSicurezza: true,
      conversazioneId: 'c1',
    })
  })

  it('arriva anche se il servizio non risponde, senza aspettare il tempo massimo', async () => {
    vi.useFakeTimers()
    invoca(() => new Promise(() => {}))
    const esito = inviaMessaggio({ testo: 'voglio morire' })
    await vi.advanceTimersByTimeAsync(ATTESA_SICUREZZA_MS)
    expect((await esito).rispostaDiSicurezza).toBe(true)
  })

  it('un messaggio qualsiasi senza rete resta un errore', async () => {
    invoca(async () => {
      throw new Error('offline')
    })
    await expect(inviaMessaggio({ testo: 'In che Fase sono?' })).rejects.toThrow()
  })
})

it('una Conversazione con un id malformato non interroga il database', async () => {
  const lettura = vi.spyOn(supabase, 'from')
  expect(await messaggi('non-un-uuid')).toEqual([])
  expect(lettura).not.toHaveBeenCalled()
})
