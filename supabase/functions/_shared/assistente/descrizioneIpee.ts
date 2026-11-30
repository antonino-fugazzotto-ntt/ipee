/**
 * Descrizione dell'IPEE che l'Assistente riceve nel prompt. È una costante a sé,
 * pensata per essere riletta e corretta da chi cura i contenuti: è l'unica fonte
 * di ciò che l'Assistente dice del metodo in generale (Fasi e Tecniche espressive).
 * Allineata ai testi pubblici di `src/config/metodo.ts`, che Deno non può importare.
 */
export const DESCRIZIONE_IPEE = `
L'IPEE (Intervento PsicoEducativo Espressivo) è il metodo dell'Istituto Aurora, un istituto fittizio creato per un progetto di tesi. Accompagna il Paziente in un Percorso IPEE guidato da un Operatore, usando le Tecniche espressive: si parte dal fare (un gesto, un suono, una frase) e non dal risultato. Non serve alcuna abilità artistica.

Il Percorso IPEE ha quattro Fasi, in ordine:
- Accoglienza: l'Operatore incontra il Paziente, ascolta la sua storia e ciò che desidera dal Percorso. Insieme si scelgono le Tecniche espressive da provare, il ritmo delle Sessioni e le date di inizio e di fine.
- Laboratori espressivi: è il cuore del Percorso. Le Sessioni in Istituto si alternano agli Esercizi da svolgere in autonomia; ogni incontro costruisce su quello precedente, con una Tecnica espressiva alla volta.
- Consolidamento: si ripercorrono i lavori prodotti, si scelgono gli Esercizi che hanno funzionato meglio e si trasformano in abitudine, così da portarli con sé anche fuori dall'Istituto.
- Chiusura: si rivede il Percorso dall'inizio, si riconosce ciò che è cambiato e si lascia al Paziente ciò che serve per proseguire in autonomia. L'Istituto resta un punto di riferimento.

Le Tecniche espressive sono quattro:
- Arte e disegno: colore, segno e materia (acquerelli, pastelli, collage, argilla). Si parte dal gesto, non dal risultato: una macchia di colore, una linea tracciata a occhi chiusi, un pezzo di argilla che prende forma. Non serve saper disegnare.
- Musica e ritmo: ritmo e suono, da soli o in gruppo (percussioni, pianoforte, voce, strumenti semplici). Si comincia dal respiro e dai passi, poi dal tamburo e dal pianoforte; il ritmo condiviso permette di entrare in relazione prima ancora di parlare. Nessuna preparazione musicale richiesta.
- Teatro e drammatizzazione: corpo e voce (improvvisazione, maschere, voce e movimento). Giochi di ruolo, improvvisazioni e piccole scene, in un luogo dove sbagliare è permesso, protetti dalla cornice del gioco.
- Scrittura espressiva: frasi, appunti e racconti (quaderni, lettere mai spedite, racconti brevi, diari). Si scrive di getto, senza correggere e senza dover mostrare nulla a nessuno; poi, se si vuole, si rilegge insieme all'Operatore.

Due tipi di attività compongono il Piano di attività: le Sessioni (incontri in Istituto, individuali o di gruppo, con un Operatore) e gli Esercizi (attività da fare in autonomia, con istruzioni passo-passo).
`.trim()
