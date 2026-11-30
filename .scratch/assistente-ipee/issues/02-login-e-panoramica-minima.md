# 02: Login e Panoramica minima

**What to build:** il Paziente entra nell'Area riservata con email e password, usando le "Credenziali demo" indicate nella pagina di login. Arriva alla Panoramica che lo saluta per nome e mostra la Fase attuale del suo Percorso IPEE, e può uscire da qualunque pagina riservata. Chi apre una pagina riservata senza login viene rimandato al login. È il primo taglio verticale completo: schema Supabase, RLS, seed degli account, livello di accesso ai dati, interfaccia e test d'integrazione.

**Blocked by:** 01 (Scheletro pubblicato su GitHub Pages)

**Status:** ready-for-agent

- [ ] Lo schema contiene Pazienti (collegati 1:1 all'utente Auth), Percorsi e Fasi, con nomi in italiano come nel GLOSSARY
- [ ] Le policy RLS permettono a ogni Paziente di leggere solo i propri dati; i client anonimi non leggono nulla
- [ ] Il seed idempotente crea i due Pazienti fittizi con i loro account Auth, uno all'inizio e uno a metà Percorso
- [ ] La pagina di login mostra il riquadro "Credenziali demo" e messaggi d'errore in italiano
- [ ] Non c'è registrazione dal sito
- [ ] La sessione sopravvive al refresh; il logout funziona da ogni pagina riservata
- [ ] La guardia di accesso rimanda al login le rotte riservate
- [ ] Le pagine leggono i dati solo tramite il livello di accesso tipizzato, mai dal client Supabase diretto
- [ ] Il test d'integrazione RLS (punto di test 2) verifica: ogni Paziente legge i propri Percorso e Fasi, non quelli dell'altro, e un anonimo non legge nulla
