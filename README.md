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
| `npm run reseed` | Riallinea le date del progetto remoto a oggi (vedi sotto) |

## Date sempre attuali: `npm run reseed`

Il seed (`supabase/seed.sql`) esprime ogni data relativa a oggi: il Percorso IPEE, le Fasi, le Sessioni e gli Esercizi dei due Pazienti demo. Con il passare dei giorni le date si allontanano da oggi (Giulia non sarebbe più "all'inizio"). Per riportarle a oggi:

```
npm run reseed
```

Il comando riesegue `supabase/seed.sql` sul progetto collegato (`npx supabase db query --remote`). Il seed è idempotente: ricalcola le date, aggiorna le righe esistenti e non tocca gli account Auth, quindi password e sessioni dei Pazienti demo restano valide. Prima di scrivere sul remoto la CLI chiede conferma; per saltarla: `npm run reseed -- --yes`.

Attenzione: `supabase db push --include-seed` non riesegue un seed già applicato (la CLI aggiorna solo l'hash del file), quindi dopo il primo push il modo per rieseguirlo, o per riancorare le date, è sempre `npm run reseed`.

Serve la CLI Supabase già collegata al progetto (`npx supabase link`).

## Database

Schema in `supabase/migrations/`, dati demo in `supabase/seed.sql`. Il catalogo del seed (Tecniche espressive e Operatori) deve restare uguale a `src/config/metodo.ts` e `src/config/equipe.ts`: lo verifica `tests/seed-catalogo.test.ts`.
