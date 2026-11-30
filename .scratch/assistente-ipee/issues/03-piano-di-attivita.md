# 03: Piano di attività

**What to build:** il Paziente apre il Piano di attività e vede il suo Percorso IPEE raggruppato per Fase e ordinato nel tempo. Sessioni in Istituto ed Esercizi in autonomia sono distinti a colpo d'occhio, e gli elementi passati, in corso e futuri hanno un aspetto diverso. Ogni Sessione mostra data, ora, luogo, Operatore, Tecnica espressiva e se è individuale o di gruppo. La Panoramica mostra la prossima Sessione e l'Esercizio in corso, con scorciatoie verso il Piano. Le date sono sempre attuali grazie al comando di riallineamento.

**Blocked by:** 02 (Login e Panoramica minima)

**Status:** ready-for-agent

- [ ] Lo schema aggiunge Sessioni, Esercizi (con istruzioni come elenco ordinato di passi), Operatori e Tecniche espressive
- [ ] Le RLS su Sessioni ed Esercizi seguono il Percorso del Paziente; Operatori e Tecniche espressive sono leggibili da ogni utente autenticato
- [ ] Il seed popola Fasi (Accoglienza, Laboratori espressivi, Consolidamento, Chiusura), Tecniche espressive (Arte e disegno, Musica e ritmo, Teatro e drammatizzazione, Scrittura espressiva), Operatori e i due Piani di attività, con date relative a oggi
- [ ] `npm run reseed` riallinea tutte le date a oggi senza toccare gli account Auth
- [ ] La pagina Piano di attività rispetta raggruppamento, ordinamento, distinzione Sessione/Esercizio e stati temporali
- [ ] La Panoramica mostra la prossima Sessione e l'Esercizio in corso, oppure un messaggio chiaro se non ce ne sono
- [ ] Il test RLS è esteso: nessun Paziente legge Sessioni o Esercizi dell'altro
