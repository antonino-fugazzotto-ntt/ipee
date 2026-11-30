import { messaggioErroreAccesso } from '../src/dati/erroriAccesso'

describe('messaggioErroreAccesso', () => {
  it('credenziali sbagliate: invita a controllare email e password', () => {
    expect(messaggioErroreAccesso({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toMatch(
      /email o la password non sono corrette/i,
    )
    // Senza codice, riconosce comunque il messaggio storico di GoTrue.
    expect(messaggioErroreAccesso({ message: 'Invalid login credentials' })).toMatch(/non sono corrette/i)
  })

  it('troppi tentativi', () => {
    expect(messaggioErroreAccesso({ code: 'over_request_rate_limit', status: 429, message: 'x' })).toMatch(
      /troppi tentativi/i,
    )
  })

  it('problemi di rete', () => {
    expect(messaggioErroreAccesso({ name: 'AuthRetryableFetchError', message: 'Failed to fetch' })).toMatch(
      /collegarci|connessione/i,
    )
  })

  it('qualsiasi altro errore ha un messaggio generico in italiano', () => {
    expect(messaggioErroreAccesso({ message: 'boom' })).toMatch(/impossibile accedere/i)
  })
})
