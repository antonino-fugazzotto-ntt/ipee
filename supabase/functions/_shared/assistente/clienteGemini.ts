import type { ClienteGemini } from './tipi.ts'

/**
 * Modello di default: il Flash più recente disponibile nel piano gratuito
 * (verificato su ai.google.dev il 30/11/2026). Si cambia con la variabile `GEMINI_MODEL`,
 * senza toccare il codice.
 */
export const MODELLO_GEMINI_DEFAULT = 'gemini-3.8-flash'

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

interface OpzioniGemini {
  chiaveApi: string | undefined
  modello?: string | undefined
  /** Per i test; di default `fetch`. */
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

interface RispostaGeminiApi {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
  promptFeedback?: { blockReason?: string }
}

/** Cliente Gemini via REST (`generateContent`). La chiave arriva da un secret Supabase, mai dal browser. */
export function creaClienteGemini({
  chiaveApi,
  modello,
  fetchImpl = fetch,
  timeoutMs = 25_000,
}: OpzioniGemini): ClienteGemini {
  return {
    async genera({ istruzioniDiSistema, contenuti }) {
      if (!chiaveApi) throw new Error('Chiave Gemini non configurata (secret GEMINI_API_KEY).')
      const nomeModello = modello?.trim() || MODELLO_GEMINI_DEFAULT

      const risposta = await fetchImpl(`${BASE}/${encodeURIComponent(nomeModello)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chiaveApi },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: istruzioniDiSistema }] },
          contents: contenuti.map((c) => ({ role: c.ruolo, parts: [{ text: c.testo }] })),
          generationConfig: { temperature: 0.5, maxOutputTokens: 4096 },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (!risposta.ok) {
        // Non si riporta il corpo: può contenere dettagli della richiesta.
        throw new Error(`Gemini ha risposto ${risposta.status} (modello ${nomeModello}).`)
      }

      const dati = (await risposta.json()) as RispostaGeminiApi
      if (dati.promptFeedback?.blockReason) {
        throw new Error(`Gemini ha bloccato la richiesta: ${dati.promptFeedback.blockReason}.`)
      }
      const parti = dati.candidates?.[0]?.content?.parts ?? []
      // I "pensieri" del modello, se presenti, non sono parte della risposta.
      const testo = parti
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('')
        .trim()
      if (testo === '') {
        throw new Error(`Gemini non ha restituito testo (finishReason: ${dati.candidates?.[0]?.finishReason ?? 'n/d'}).`)
      }
      return testo
    },
  }
}
