# Assistente IPEE

Area riservata ai pazienti di un istituto che eroga l'IPEE: il paziente consulta la propria scheda e il proprio piano e dialoga con un assistente conversazionale che lo orienta sul percorso.

## Persone e luoghi

**Istituto**:
Il centro (fittizio) che eroga l'IPEE e ospita l'area riservata.
_Avoid_: Clinica, centro, struttura

**Paziente**:
La persona che segue un Percorso IPEE presso l'Istituto e accede all'area riservata.
_Avoid_: Utente, cliente, utente finale

**Operatore**:
Il professionista dell'Istituto che conduce le Sessioni e segue il Paziente. Non accede all'area riservata nella versione attuale.
_Avoid_: Terapeuta (quando si intende il ruolo generico), conduttore, staff

**Area riservata**:
La parte del sito dell'Istituto accessibile al Paziente dopo il login.
_Avoid_: Portale, dashboard (come nome dell'area), app

**Scheda anagrafica**:
I dati identificativi e di contatto del Paziente, consultabili in sola lettura.
_Avoid_: Profilo, anagrafica utente, cartella

## Percorso

**IPEE**:
Intervento PsicoEducativo Espressivo: il modello di intervento erogato dall'Istituto.

**Percorso IPEE**:
Il programma IPEE assegnato a un singolo Paziente, con data di inizio e di fine, articolato in Fasi.
_Avoid_: Trattamento, terapia, programma

**Fase**:
Una tappa ordinata del Percorso IPEE (es. accoglienza, laboratori, chiusura).
_Avoid_: Step, modulo, livello

**Sessione**:
Un incontro in Istituto, individuale o di gruppo, con data, luogo e Operatore, basato su una Tecnica espressiva.
_Avoid_: Seduta, lezione, appuntamento, laboratorio (come sinonimo)

**Esercizio**:
Un'attività che il Paziente svolge in autonomia tra una Sessione e l'altra, con istruzioni passo-passo.
_Avoid_: Compito, homework, task

**Tecnica espressiva**:
Il mezzo espressivo su cui si basa una Sessione o un Esercizio (es. arte, musica, teatro, scrittura).
_Avoid_: Disciplina, attività (come sinonimo)

**Piano di attività**:
L'elenco ordinato nel tempo delle Sessioni e degli Esercizi del Percorso IPEE di un Paziente.
_Avoid_: Calendario, agenda, programma

## Assistente

**Assistente**:
Il chatbot dell'area riservata che risponde al Paziente sul suo Piano di attività, sugli Esercizi e sull'IPEE in generale, senza mai dare indicazioni cliniche.
_Avoid_: Bot, chatbot (nei testi rivolti al paziente), AI, terapeuta virtuale

**Conversazione**:
Uno scambio di messaggi tra il Paziente e l'Assistente, conservato e ritrovabile al login successivo.
_Avoid_: Chat, thread, sessione (riservato alle Sessioni in Istituto)

**Risposta di sicurezza**:
Il messaggio fisso con cui l'Assistente, quando rileva segnali di disagio acuto o di rischio, indirizza il Paziente all'Istituto e ai numeri di emergenza invece di rispondere nel merito.
_Avoid_: Escalation, alert
