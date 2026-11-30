# 06: Assistente ovunque

**What to build:** da ogni pagina dell'Area riservata il Paziente apre l'Assistente in un pannello laterale con un pulsante fisso. Trova domande suggerite, può iniziare una "Nuova conversazione" e riaprire le Conversazioni precedenti. Dalla pagina di un Esercizio, "Chiedi all'Assistente" apre l'Assistente già focalizzato su quell'Esercizio. In ogni Conversazione è visibile la nota "L'Assistente non sostituisce il tuo Operatore".

**Blocked by:** 04 (Esercizio e Scheda anagrafica), 05 (Assistente: prima risposta vera)

**Status:** ready-for-agent

- [ ] Il pulsante fisso e il pannello laterale funzionano in tutte le pagine riservate, su desktop e su mobile
- [ ] Ci sono domande suggerite: "Qual è la mia prossima Sessione?", "Come si fa l'Esercizio di questa settimana?", "In che Fase sono?"
- [ ] "Nuova conversazione" avvia una Conversazione vuota; lo storico elenca le Conversazioni precedenti e le riapre
- [ ] "Chiedi all'Assistente" da un Esercizio passa l'Esercizio al gestore, che lo include nel prompt
- [ ] La nota "L'Assistente non sostituisce il tuo Operatore" è sempre visibile
- [ ] I messaggi con Risposta di sicurezza sono resi in modo distinto
- [ ] Il test del gestore è esteso al caso dell'Esercizio focalizzato
- [ ] Se la sessione è revocata o scaduta (l'Assistente o una lettura rispondono 401/403), il Paziente torna al login con il messaggio "La sessione è scaduta, accedi di nuovo" invece di vedere errori generici
