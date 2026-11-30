# Assistente IPEE

Sito dell'Istituto Aurora (fittizio) con Area riservata per i Pazienti e Assistente conversazionale. Vite + React + TypeScript, Supabase come backend. Vocabolario di dominio in [`GLOSSARY.md`](GLOSSARY.md).

Sito pubblicato: <https://antonino-fugazzotto-ntt.github.io/ipee/>

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Avvia il sito in locale |
| `npm run build` | Controllo dei tipi e build di produzione |
| `npm test` | Test unitari e di componente (Vitest) |
| `npm run test:rls` | Test d'integrazione contro il progetto Supabase reale: RLS e livello dati |
| `npm run e2e` | Percorso end-to-end (Playwright) sul sito compilato, su desktop e mobile (vedi sotto) |
| `npm run screenshot` | Riallinea le date, poi rilancia il percorso e rigenera gli screenshot in `docs/poc/screenshot/` |
| `npm run reseed` | Riallinea le date del progetto remoto a oggi (vedi sotto) |

## Date sempre attuali: `npm run reseed`

Il seed (`supabase/seed.sql`) esprime ogni data relativa a oggi: il Percorso IPEE, le Fasi, le Sessioni e gli Esercizi dei due Pazienti demo. Con il passare dei giorni le date si allontanano da oggi (Giulia non sarebbe più "all'inizio"). Per riportarle a oggi:

```
npm run reseed
```

Il comando riesegue `supabase/seed.sql` sul progetto collegato (`npx supabase db query --remote`). Il seed è idempotente: ricalcola le date, aggiorna le righe esistenti e non tocca gli account Auth, quindi password e sessioni dei Pazienti demo restano valide. Prima di scrivere sul remoto la CLI chiede conferma; per saltarla: `npm run reseed -- --yes`.

Attenzione: `supabase db push --include-seed` non riesegue un seed già applicato (la CLI aggiorna solo l'hash del file), quindi dopo il primo push il modo per rieseguirlo, o per riancorare le date, è sempre `npm run reseed`.

Serve la CLI Supabase già collegata al progetto (`npx supabase link`).

## Percorso end-to-end e screenshot

`npm run e2e` compila il sito, lo serve in locale con `vite preview` (<http://localhost:4173/ipee/>) ed esegue `e2e/percorso.spec.ts` con Playwright, in due progetti: `desktop` (1440×900) e `mobile` (390×844).

- **Percorso**: Home, Accesso con Giulia (credenziali demo, le stesse di `src/dati/credenzialiDemo.ts`), Panoramica, Piano di attività, Esercizio, "Chiedi all'Assistente", domanda "Qual è la mia prossima Sessione?" con risposta vera di Gemini (qualche secondo), chiusura del pannello, Scheda anagrafica, "Esci" fino alla Home. Un secondo test verifica che una frase di rischio riceva la Risposta di sicurezza (senza passare da Gemini).
- **Rete**: i test usano il progetto Supabase reale e la chiave Gemini della Edge Function, quindi servono rete e account demo attivi.
- **Browser**: Playwright non scarica nulla, usa il browser già installato. Di default Microsoft Edge; per Chrome: `PLAYWRIGHT_CHANNEL=chrome npm run e2e`.
- **Un progetto solo**: `npm run e2e -- --project=desktop` (o `mobile`).
- **Screenshot**: `npm run e2e` non scrive nulla nel repo. `npm run screenshot` esegue prima `npm run reseed -- --yes` (operazione remota: date di Giulia e Marco riallineate a oggi, così le schermate sono ripetibili) e poi il percorso con `SCREENSHOT=1`, che salva in `docs/poc/screenshot/` i file `NN-nome-desktop.png` e `NN-nome-mobile.png` (home, metodo, equipe, accesso, panoramica, piano, esercizio, assistente-pannello, assistente-risposta, risposta-sicurezza, scheda). Il testo della risposta dell'Assistente cambia a ogni esecuzione.
- Il Piano di attività e le date mostrate dipendono da quando è stato eseguito l'ultimo `reseed`: se il percorso fallisce perché Giulia non ha più un Esercizio nel Piano, lanciare `npm run reseed`.

## Database

Schema in `supabase/migrations/`, dati demo in `supabase/seed.sql`. Il catalogo del seed (Tecniche espressive e Operatori) deve restare uguale a `src/config/metodo.ts` e `src/config/equipe.ts`: lo verifica `tests/seed-catalogo.test.ts`.
