import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { EQUIPE } from '../src/config/equipe'
import { TECNICHE } from '../src/config/metodo'

/**
 * Il catalogo (Tecniche espressive e Operatori) vive due volte: in `src/config/` per le pagine
 * pubbliche e in `supabase/seed.sql` per il Piano di attività. Questo test impedisce che divergano.
 */
const seed = readFileSync(resolve(process.cwd(), 'supabase/seed.sql'), 'utf8').replace(/\r\n/g, '\n')

function riga(valori: readonly string[]): string {
  return `(${valori.map((v) => `'${v.replaceAll("'", "''")}'`).join(', ')})`
}

describe('seed.sql allineato a src/config', () => {
  it.each(TECNICHE.map((t) => [t.id, t] as const))('la Tecnica espressiva «%s» è identica', (_id, t) => {
    expect(seed).toContain(riga([t.id, t.nome, t.descrizione]))
  })

  it.each(EQUIPE.map((o) => [o.id, o] as const))('l\'Operatore «%s» è identico (id, nome, ruolo, Tecnica, bio, foto)', (_id, o) => {
    expect(seed).toContain(riga([o.id, o.nome, o.ruolo, o.tecnica, o.bio, o.foto]))
  })

  it('il seed non semina Operatori che l\'Équipe non ha', () => {
    const blocco = seed.split('insert into public.operatori')[1].split('on conflict')[0]
    const id = [...blocco.matchAll(/^ {2}\('([a-z0-9-]+)'/gm)].map((m) => m[1])
    expect(id.sort()).toEqual(EQUIPE.map((o) => o.id).sort())
  })
})
