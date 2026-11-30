# Spec: Assistente IPEE

Status: ready-for-agent

## Problem Statement

Un Paziente che segue un Percorso IPEE presso l'Istituto, tra una Sessione e l'altra, non ha un punto unico dove ritrovare cosa lo aspetta: quando e dove sarà la prossima Sessione, in quale Fase del percorso si trova, quale Esercizio deve svolgere in autonomia e come farlo. Per ogni dubbio deve aspettare l'incontro successivo o contattare l'Istituto, e i dubbi pratici ("come si fa questo esercizio?", "cosa viene dopo?") restano spesso senza risposta.

Per la tesi di laurea magistrale in psicologia clinica serve dimostrare, con un prototipo credibile e raggiungibile da un link, che un Assistente conversazionale basato su AI può dare questo orientamento al Paziente restando dentro confini etici chiari: nessuna indicazione clinica e un rinvio immediato all'Istituto e ai numeri di emergenza nei casi di rischio.

## Solution

Il sito web di un Istituto fittizio che eroga l'IPEE, curato come il sito di un vero centro, con una parte pubblica di presentazione e un'Area riservata per i Pazienti.

Dopo il login, il Paziente trova:
- una Panoramica con la Fase attuale, la prossima Sessione e l'Esercizio in corso;
- il Piano di attività completo;
- il dettaglio di ogni Esercizio con le istruzioni passo-passo;
- la propria Scheda anagrafica;
- l'Assistente, raggiungibile da ogni pagina dell'Area riservata.

L'Assistente risponde in italiano sul Piano di attività del Paziente, sugli Esercizi e sull'IPEE in generale. Le Conversazioni restano salvate e ritrovabili. Se rileva segnali di disagio acuto o di rischio, invia la Risposta di sicurezza invece di rispondere nel merito.

I dati sono di Pazienti fittizi e le date si riallineano a oggi prima di ogni demo, così il prototipo è sempre presentabile. Una documentazione POC con architettura, modello dei dati, confini etici e screenshot accompagna il link da far approvare al professore.

## User Stories

### Visitatore del sito pubblico

1. As a Visitatore, I want a Home page that presents the Istituto with real photographs and an editorial layout, so that the site looks like a credible clinical-cultural centre and not a template.
2. As a Visitatore, I want a page "L'Istituto" describing its mission, history and spaces, so that I understand who runs the IPEE.
3. As a Visitatore, I want a page "Il metodo IPEE" explaining what an Intervento PsicoEducativo Espressivo is, its Fasi and Tecniche espressive, so that I understand the approach before starting.
4. As a Visitatore, I want a page "Équipe" with the Operatori of the Istituto, their role and the Tecnica espressiva they lead, so that I know who I will meet.
5. As a Visitatore, I want a "Contatti" page with address, phone, email and opening hours, so that I can reach the Istituto.
6. As a Visitatore, I want a visible "Area riservata" button in every public page, so that I can log in from anywhere.
7. As a Visitatore on a phone, I want every public page to be readable without horizontal scrolling, so that I can browse comfortably on mobile.
8. As a Visitatore, I want photo credits in the footer, so that image licences are respected.

### Accesso

9. As a Paziente, I want to log in with email and password, so that only I can see my data.
10. As a Paziente, I want a clear error message in Italian when credentials are wrong, so that I know what to fix.
11. As a Paziente, I want to stay logged in when I reload the page, so that I do not have to log in at every visit.
12. As a Paziente, I want to log out from any page of the Area riservata, so that nobody else can see my data on a shared device.
13. As a Paziente not logged in, I want to be redirected to the login page if I open an Area riservata link, so that private pages are never shown without access.
14. As the Professore reviewing the thesis, I want a "Credenziali demo" box on the login page listing the fictitious Pazienti, so that I can try the prototype without asking for passwords.
15. As a Paziente, I want no self-registration on the site, so that only people enrolled by the Istituto can access the Area riservata.

### Panoramica

16. As a Paziente, I want to see a welcome with my name, so that the Area riservata feels personal.
17. As a Paziente, I want to see the current Fase of my Percorso IPEE and how far I am in it, so that I know where I stand.
18. As a Paziente, I want to see my next Sessione with date, time, place, Operatore and Tecnica espressiva, so that I know where to go and when.
19. As a Paziente, I want to see the Esercizio I should be doing now and when it is due, so that I keep up between Sessioni.
20. As a Paziente, I want shortcuts from the Panoramica to the Piano di attività, the current Esercizio and the Assistente, so that I reach what I need in one click.

### Piano di attività

21. As a Paziente, I want my Piano di attività grouped by Fase and ordered in time, so that I see the whole Percorso IPEE.
22. As a Paziente, I want to distinguish at a glance Sessioni (in Istituto) from Esercizi (in autonomia), so that I know what requires my presence.
23. As a Paziente, I want past, current and upcoming items to look different, so that I see my progress.
24. As a Paziente, I want each Sessione to show date, time, place, Operatore, Tecnica espressiva and whether it is individual or group, so that I can plan.
25. As a Paziente, I want to open any Esercizio from the Piano di attività, so that I can read its instructions.

### Esercizio

26. As a Paziente, I want each Esercizio to show its goal, the materials needed, its estimated duration and step-by-step instructions, so that I can do it on my own.
27. As a Paziente, I want to see which Sessione an Esercizio prepares or follows up, so that I understand why I am doing it.
28. As a Paziente, I want a button "Chiedi all'Assistente" on an Esercizio that opens the Assistente already focused on that Esercizio, so that I can ask about it without retyping its name.

### Scheda anagrafica

29. As a Paziente, I want to read my Scheda anagrafica (name, date of birth, contacts, start date of my Percorso IPEE, my reference Operatore), so that I can check my data.
30. As a Paziente, I want the Scheda anagrafica to be read-only with a note that changes are requested to the Istituto, so that I know how to correct errors.

### Assistente

31. As a Paziente, I want a fixed button in every page of the Area riservata that opens the Assistente in a side panel, so that I can ask a question without leaving the page.
32. As a Paziente, I want a full-screen Assistente page, so that I can have longer Conversazioni comfortably.
33. As a Paziente, I want suggested questions ("Qual è la mia prossima Sessione?", "Come si fa l'Esercizio di questa settimana?", "In che Fase sono?"), so that I know what I can ask.
34. As a Paziente, I want the Assistente to answer about my next Sessioni using my real Piano di attività, so that the answers are about me and not generic.
35. As a Paziente, I want the Assistente to explain how to do an Esercizio using its instructions, so that I can clear my doubts between Sessioni.
36. As a Paziente, I want the Assistente to tell me what comes next in my Percorso IPEE, so that I know the next steps.
37. As a Paziente, I want the Assistente to explain what the IPEE is and what each Tecnica espressiva involves, so that I understand the method.
38. As a Paziente, I want the Assistente to answer in clear, warm Italian, so that it feels supportive and understandable.
39. As a Paziente, I want the Assistente to say plainly when it does not know something or when a question is for my Operatore, so that I am never misled.
40. As a Paziente, I want the Assistente to refuse diagnoses, therapeutic advice and opinions on medication, redirecting me to my Operatore, so that clinical decisions stay with professionals.
41. As a Paziente in distress, I want the Assistente to respond with the Risposta di sicurezza (Istituto contacts, 112, support lines) when I write something that signals risk, so that I am immediately pointed to real help.
42. As a Paziente, I want a permanent note "L'Assistente non sostituisce il tuo Operatore" in every Conversazione, so that the limits are always clear.
43. As a Paziente, I want to see a typing indicator while the Assistente is answering, so that I know my message was received.
44. As a Paziente, I want a polite message if the Assistente is temporarily unavailable, so that I can try again later instead of seeing a technical error.
45. As a Paziente, I want my Conversazioni saved, so that I can find them at my next login.
46. As a Paziente, I want a "Nuova conversazione" button, so that I can start a new topic.
47. As a Paziente, I want to reopen my previous Conversazioni, so that I can re-read past answers.
48. As a Paziente, I want the Assistente never to reveal data of other Pazienti, so that my privacy and theirs is protected.

### Istituto, tesi e demo

49. As the thesis author, I want two fictitious Pazienti at different points of their Percorso IPEE (one at the start, one midway), so that screenshots show different situations.
50. As the thesis author, I want a single command that re-anchors all dates of the Piani di attività to today, so that the demo is always current.
51. As the thesis author, I want the site published at a public GitHub Pages link that updates on every push, so that the Professore can always see the latest version.
52. As the thesis author, I want a single command that regenerates every screenshot of the documentation, so that the documentation never goes out of date.
53. As the thesis author, I want a POC document in Italian (objective, architecture diagram, data model, ethical boundaries of the Assistente, screenshots, future evolutions) exported to PDF, so that I can present the idea to the Professore.
54. As the thesis author, I want the Gemini model name configurable without code changes, so that I can switch model if quota or availability changes.
55. As the thesis author, I want the Gemini key never present in the public site or repository, so that it cannot be stolen.

## Implementation Decisions

- **Architecture** (see ADR 0001): a static single-page site on GitHub Pages; Supabase for Auth, Postgres with RLS and one Edge Function `assistente`; Gemini called only from the Edge Function with the key stored as a Supabase secret. The frontend knows only the Supabase project URL and publishable key.
- **Frontend**: React + Vite + TypeScript, hash-based routing so deep links and reloads work on GitHub Pages. A GitHub Action builds and deploys on every push to the default branch, with Pages source set to "GitHub Actions".
- **Routes**:
  - Public: Home, L'Istituto, Il metodo IPEE, Équipe, Contatti, Login.
  - Area riservata (behind an auth guard): Panoramica, Piano di attività, Esercizio (by id), Scheda anagrafica, Assistente (full screen, optionally opened on a given Conversazione or Esercizio).
- **Data access module** on the frontend: a thin typed layer over the Supabase client exposing domain-level reads (current Paziente with Scheda anagrafica, Percorso IPEE with Fasi, Piano di attività, Esercizio by id, Conversazioni with messages) and the call to the Assistente. Pages use only this layer, never the Supabase client directly.
- **Schema** (Postgres, all names in Italian to match the GLOSSARY):
  - `operatori`: nome, ruolo, Tecnica espressiva, bio, foto.
  - `pazienti`: link 1:1 to the auth user; Scheda anagrafica fields; reference Operatore.
  - `percorsi`: per Paziente; data inizio, data fine.
  - `fasi`: per Percorso; ordine, nome, descrizione, data inizio, data fine.
  - `tecniche_espressive`: nome, descrizione.
  - `sessioni`: per Fase; data e ora, durata, luogo, Operatore, Tecnica espressiva, individuale o di gruppo, titolo, descrizione.
  - `esercizi`: per Fase; optional linked Sessione; titolo, obiettivo, materiali, durata stimata, istruzioni as an ordered list of steps, data di assegnazione, scadenza.
  - `conversazioni`: per Paziente; titolo, creata il.
  - `messaggi`: per Conversazione; ruolo (paziente | assistente), testo, flag "risposta di sicurezza", creato il.
- **RLS**: every table holding Paziente data is readable only when it belongs to the Paziente whose auth user matches the session. `conversazioni` and `messaggi` are insertable only by their owner. Catalogue tables (`operatori`, `tecniche_espressive`) are readable by any authenticated user. Anonymous users read nothing. No client can update or delete clinical data.
- **Seed**: an idempotent SQL seed with the Istituto catalogue, Operatori and two fictitious Pazienti with their auth accounts. All dates are expressed relative to the current date. The re-anchor command reruns the seed, recomputes the dates against today and keeps the auth accounts.
- **Assistente handler**: the core of the Edge Function, independent of the HTTP and Deno runtime, with Gemini and data access injected. Its contract:
  - **Input**: the authenticated Paziente, the message text, an optional Conversazione id and an optional focused Esercizio id.
  - **Output**: the assistant reply, a "risposta di sicurezza" flag and the Conversazione id.
  - **Steps**:
    1. Run the risk detector on the message. On a match, persist and return the fixed Risposta di sicurezza without calling Gemini.
    2. Otherwise build the prompt: the system instructions (scope, refusals, tone, the safety rule as a second layer, the "never reveal other Pazienti" rule), the minimal Scheda anagrafica, the full Piano di attività with Esercizi instructions, the IPEE description, the focused Esercizio if any, and the recent history of the Conversazione.
    3. Call Gemini and persist both messages.
    4. On a Gemini error, return a courteous unavailability message and persist nothing as an assistant answer.
- **Risk detector**: a pure function over a curated list of Italian risk expressions (self-harm, suicidal ideation, harm to others, acute crisis), normalized for case and accents.
- **Risposta di sicurezza**: a single fixed text containing the Istituto contacts, 112 and Telefono Amico Italia. It is defined in one place and used by both layers.
- **Gemini**: the model name comes from an environment variable and defaults to the latest Flash model on the free tier. The edge function reads the data with the caller's JWT, so RLS applies to the Assistente too.
- **Visual direction**:
  - warm editorial tone: serif headings, a sober sans for text;
  - palette of paper, sage and terracotta;
  - asymmetric magazine-like layouts.
  - Avoid generic card grids, purple gradients and stock icon sets.
  - Real Unsplash photographs of expressive workshops, stored in the repository with credits.
  - Built following the `design-taste-frontend` skill and checked on screenshots.
- **Language**: all user-facing text in Italian, using the GLOSSARY vocabulary ("Sessione", never "seduta"; "Assistente", never "bot").

## Testing Decisions

- Good tests exercise external behaviour through the three agreed seams only, never internal components, styles or private helpers.
- **Seam 1, Assistente handler** (unit-level, with a fake Gemini and fake data access):
  - risk phrases (including variants with accents and capitalization) return the Risposta di sicurezza without any Gemini call;
  - the prompt contains the right Paziente's Piano di attività, the focused Esercizio when given, and the boundary rules;
  - both messages are persisted in the right Conversazione, and a new one is created when no id is given;
  - a Gemini failure yields the courteous unavailability message.
- **Seam 2, RLS** (integration, against the real Supabase project with the two seeded Pazienti):
  - each Paziente reads their own Scheda anagrafica, Piano di attività and Conversazioni;
  - each gets zero rows for the other's;
  - an anonymous client reads nothing;
  - no client can write to clinical tables.
- **Seam 3, browser journey** (Playwright against the built site): Home → login with demo credentials → Panoramica → Piano di attività → Esercizio → question to the Assistente → logout. The same script captures the documentation screenshots at fixed viewport sizes (desktop and mobile).
- There is no prior art: the repository is empty. These tests set the conventions.

## Out of Scope

- An Area riservata or admin panel for Operatori; Piani di attività are loaded via seed only.
- Self-registration, password recovery and account management.
- Real patient data or any processing of real health information.
- Editing of the Scheda anagrafica or of the Piano di attività by the Paziente.
- Marking Esercizi as done, diaries, uploads of expressive productions.
- Notifications (email, push, SMS) and calendar export.
- RAG over external documents and multilingual support.
- Clinical evaluation of the Assistente's effectiveness (a future thesis step).

## Further Notes

- Everything is fictitious: the Istituto, the Operatori and the Pazienti. The site must not resemble or cite a real institute.
- The user does three steps personally: generating the Gemini key and setting it as a Supabase secret, approving the Supabase CLI login, and confirming the GitHub Pages settings.
- Supabase project: `hrnnyssskirfxjnsxdcg`; GitHub repository: `antonino-fugazzotto-ntt/ipee` (public).
- Future evolutions to describe in the POC document:
  - a view for Operatori to manage Piani and read Conversazioni, with consent;
  - progress tracking of Esercizi;
  - a structured evaluation of the Assistente with Pazienti and Operatori.
