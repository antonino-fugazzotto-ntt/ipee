# 01: Scheletro pubblicato su GitHub Pages

**What to build:** chi apre il link GitHub Pages del repository `antonino-fugazzotto-ntt/ipee` vede la Home essenziale dell'Istituto con l'identità visiva definitiva: font serif per i titoli e sans per il testo, palette carta/salvia/terracotta, header con il pulsante "Area riservata" e footer. Il sito si ripubblica da solo a ogni push sul branch principale. È la base React + Vite + TypeScript con routing a hash, su cui poggiano tutti gli altri ticket.

**Blocked by:** None (can start immediately)

**Status:** done (restano da verificare dopo push e configurazione di Pages le caselle aperte sotto)

- [ ] Il repository locale è collegato a `antonino-fugazzotto-ntt/ipee` e il codice è pushato
- [ ] Una GitHub Action compila il sito e lo pubblica su Pages a ogni push sul branch principale
- [ ] La sorgente di Pages è impostata su "GitHub Actions" (l'utente conferma nel browser)
- [ ] Il link pubblico mostra la Home; il refresh su una rotta interna (es. `/#/contatti`) non dà 404
- [x] I token visivi (colori, font, spaziature) sono definiti in un unico punto e riusati
- [x] Il pulsante "Area riservata" è presente nell'header e porta alla rotta di login, anche se ancora vuota
- [x] Il layout regge a 375px di larghezza senza scroll orizzontale
- [x] Nessuna chiave segreta nel repository; URL e chiave publishable di Supabase sono in configurazione
