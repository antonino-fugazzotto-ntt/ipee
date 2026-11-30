import { supabase } from '../src/dati/supabase'

describe('client Supabase', () => {
  it('è creato dalla configurazione pubblica, senza segreti', () => {
    expect(supabase).toBeDefined()
    expect(import.meta.env.VITE_SUPABASE_URL).toMatch(/^https:\/\/.+\.supabase\.co$/)
    expect(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).toMatch(/^sb_publishable_/)
  })
})
