# 09: Documentazione POC

**What to build:** il documento in italiano da presentare al professore insieme al link pubblico. Copre obiettivo e contesto della tesi, architettura (con diagramma), modello dei dati, confini etici dell'Assistente (perimetro, rifiuti, Risposta di sicurezza a due livelli, privacy), le schermate principali con gli screenshot generati e le evoluzioni future. È disponibile in Markdown nel repository e in PDF.

**Blocked by:** 08 (Percorso Playwright e screenshot)

**Status:** ready-for-agent

- [ ] Il documento sta in `docs/poc/` e usa il vocabolario del GLOSSARY
- [ ] Il diagramma di architettura mostra GitHub Pages, Supabase (Auth, Postgres con RLS, Edge Function) e Gemini, coerente con l'ADR 0001
- [ ] Gli screenshot sono quelli generati dal ticket 08
- [ ] Le evoluzioni future includono la vista Operatore, il tracciamento degli Esercizi e la valutazione strutturata dell'Assistente
- [ ] Il PDF è esportato e include il link al sito pubblicato
