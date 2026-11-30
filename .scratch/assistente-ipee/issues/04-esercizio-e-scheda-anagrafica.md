# 04: Esercizio e Scheda anagrafica

**What to build:** dal Piano di attività o dalla Panoramica il Paziente apre un Esercizio e legge obiettivo, materiali, durata stimata, istruzioni passo-passo e la Sessione che prepara o di cui è seguito. Il Paziente può anche consultare la propria Scheda anagrafica in sola lettura: nome, data di nascita, contatti, data di inizio del Percorso e Operatore di riferimento, con la nota che le modifiche si chiedono all'Istituto.

**Blocked by:** 03 (Piano di attività)

**Status:** done

- [x] La pagina Esercizio mostra tutti i campi previsti, con i passi numerati
- [x] La Sessione collegata, se presente, è mostrata con un link al Piano
- [x] Aprire l'id di un Esercizio di un altro Paziente mostra "non trovato", non un errore tecnico
- [x] La Scheda anagrafica è in sola lettura e ha la nota sulle modifiche
- [x] Le voci di navigazione dell'Area riservata includono Scheda anagrafica e Piano
- [x] Il test RLS verifica che un Paziente non legga la Scheda anagrafica dell'altro
