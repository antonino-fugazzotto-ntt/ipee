# Gemini chiamato da una Supabase Edge Function, non dal browser

Il sito è statico su GitHub Pages, quindi qualunque chiave presente nel frontend è pubblica. L'Assistente passa perciò da una Supabase Edge Function (`assistente`) che verifica il login del Paziente, legge il suo Piano di attività con i suoi permessi (RLS), costruisce il prompt e chiama Gemini con la chiave salvata come secret. Il frontend conosce solo URL e chiave publishable di Supabase.

## Considered Options

- **Chiamata diretta a Gemini dal browser**: scartata, esporrebbe la chiave e permetterebbe di aggirare le regole dell'Assistente.
- **Hosting con backend proprio (Vercel/Netlify functions)**: scartato per non aggiungere un secondo fornitore oltre a GitHub e Supabase.
