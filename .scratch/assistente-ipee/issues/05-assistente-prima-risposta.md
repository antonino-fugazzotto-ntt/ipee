# 05: Assistente: prima risposta vera

**What to build:** il Paziente apre la pagina Assistente a schermo intero, fa una domanda e riceve da Gemini una risposta in italiano basata sul suo Piano di attività reale. Se il messaggio contiene segnali di rischio, riceve la Risposta di sicurezza senza che Gemini venga chiamato. Le Conversazioni restano salvate. Se Gemini non è disponibile, compare un messaggio cortese. Il tutto passa dalla Edge Function `assistente`, come da ADR 0001.

**Blocked by:** 03 (Piano di attività)

**Status:** done

- [x] Lo schema aggiunge Conversazioni e Messaggi (ruolo, testo, flag Risposta di sicurezza), con RLS: lettura e inserimento solo per il proprietario
- [x] Il gestore dell'Assistente è indipendente dal runtime, con Gemini e accesso ai dati iniettati; la Edge Function è un adattatore sottile
- [x] Il rilevatore di rischio è una funzione pura su un elenco curato di espressioni italiane, normalizzato per maiuscole e accenti
- [x] La Risposta di sicurezza è un testo unico (contatti dell'Istituto, 112, Telefono Amico Italia) definito in un solo punto
- [x] Il prompt include le istruzioni di sistema (perimetro, rifiuto di indicazioni cliniche, tono, regola di sicurezza come secondo livello, divieto di rivelare dati di altri Pazienti), la Scheda anagrafica minima, il Piano completo, la descrizione dell'IPEE e lo storico recente
- [x] La funzione legge i dati con il JWT del chiamante, quindi le RLS valgono anche per l'Assistente
- [ ] Il modello Gemini è letto da una variabile d'ambiente, con default sul modello Flash più recente del piano gratuito; la chiave è un secret Supabase inserito dall'utente (aperta: manca ancora il secret `GEMINI_API_KEY` e la verifica di una risposta reale di Gemini)
- [x] La pagina Assistente mostra l'indicatore di scrittura e il messaggio cortese in caso di errore
- [x] I test del gestore (punto di test 1) verificano:
  - le frasi a rischio e le loro varianti danno la Risposta di sicurezza senza chiamare Gemini;
  - il prompt contiene il Piano del Paziente giusto;
  - entrambi i messaggi sono salvati, con una nuova Conversazione creata se manca l'id;
  - un errore di Gemini produce il messaggio cortese
- [x] Il test RLS verifica che un Paziente non legga le Conversazioni dell'altro
