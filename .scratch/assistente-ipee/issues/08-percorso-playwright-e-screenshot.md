# 08: Percorso Playwright e screenshot

**What to build:** un unico comando esegue, sul sito compilato, il percorso Home → login demo → Panoramica → Piano di attività → Esercizio → domanda all'Assistente → logout, e lo verifica end-to-end (punto di test 3). Lo stesso script salva gli screenshot di tutte le schermate principali, su desktop e mobile, nella cartella della documentazione POC.

**Blocked by:** 06 (Assistente ovunque), 07 (Sito pubblico completo)

**Status:** ready-for-agent

- [ ] Il test Playwright passa contro il sito compilato servito in locale
- [ ] Gli screenshot sono generati a dimensioni fisse (desktop e mobile) con nomi stabili
- [ ] Per screenshot ripetibili lo script esegue prima il riallineamento delle date
- [ ] Il comando è documentato nel README
