// Rigenera gli screenshot della documentazione POC in `docs/poc/screenshot/`.
//
//   npm run screenshot
//
// 1. riallinea a oggi le date del progetto Supabase (`npm run reseed -- --yes`, operazione REMOTA);
// 2. esegue il percorso Playwright con SCREENSHOT=1, che salva le schermate.
import { spawnSync } from 'node:child_process'

// `shell: true` serve su Windows, dove `npm` e `npx` sono file `.cmd`.
function esegui(comando, argomenti, env = {}) {
  const esito = spawnSync(comando, argomenti, { stdio: 'inherit', shell: true, env: { ...process.env, ...env } })
  if (esito.error) {
    console.error(`Impossibile lanciare ${comando}: ${esito.error.message}`)
    process.exit(1)
  }
  if (esito.status !== 0) process.exit(esito.status ?? 1)
}

esegui('npm', ['run', 'reseed', '--', '--yes'])
esegui('npx', ['playwright', 'test', ...process.argv.slice(2)], { SCREENSHOT: '1' })
