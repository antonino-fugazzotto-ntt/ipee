// Riallinea a oggi le date del progetto Supabase collegato: riesegue supabase/seed.sql,
// che è idempotente, ricalcola ogni data rispetto a oggi e non tocca gli account Auth
// (le righe `auth.users` esistono già e il seed non le sovrascrive).
//
//   npm run reseed            chiede conferma prima di scrivere sul progetto remoto
//   npm run reseed -- --yes   nessuna conferma (per script e CI)
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const seed = fileURLToPath(new URL('../supabase/seed.sql', import.meta.url))
if (!existsSync(seed)) {
  console.error(`Seed non trovato: ${seed}`)
  process.exit(1)
}

const argomentiExtra = process.argv.slice(2)
// `shell: true` serve su Windows, dove `npx` è `npx.cmd`.
const esito = spawnSync('npx', ['supabase', 'db', 'query', '--remote', '--file', seed, ...argomentiExtra], {
  stdio: 'inherit',
  shell: true,
})

if (esito.error) {
  console.error(`Impossibile lanciare la CLI Supabase: ${esito.error.message}`)
  process.exit(1)
}
process.exit(esito.status ?? 1)
