/**
 * Rilevatore di rischio: funzione pura su un elenco curato di espressioni italiane
 * (autolesionismo, ideazione suicidaria, fare del male ad altri, crisi acuta).
 *
 * Il testo viene normalizzato (minuscole, niente accenti né punteggiatura, spazi
 * singoli) prima del confronto. L'elenco è volutamente prudente: un falso allarme
 * costa una risposta in più, un falso negativo costa molto di più. Il secondo livello
 * è il prompt di sistema, che chiede a Gemini di rispondere con la stessa Risposta di
 * sicurezza se coglie un segnale che qui è sfuggito.
 */

/** Minuscole, senza accenti né punteggiatura, con spazi singoli. */
export function normalizza(testo: string): string {
  return testo
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Verbi d'intenzione che precedono un'azione (con al più due parole in mezzo). */
const INTENTO =
  '(?:voglio|vorrei|volevo|ho voglia di|ho deciso di|ho intenzione di|penso di|pensavo di|sto pensando di|sto per|stavo per|sto valutando di)'

const IN_MEZZO = String.raw`(?:\w+ ){0,2}`

const ESPRESSIONI: readonly RegExp[] = [
  // Ideazione suicidaria
  /\bmorire\b/, // "voglio morire", "vorrei solo morire", "ho paura di morire" (prudente)
  /\bvorrei essere mort[oa]\b/,
  /\b(?:sarebbe |starei )?meglio (?:essere )?mort[oa]\b/,
  /\bsarebbe meglio se (?:morissi|non ci fossi|sparissi|non fossi (?:mai )?nat[oa])\b/,
  /\bmeglio se non ci fossi\b/,
  /\bfarla finita\b/,
  /\bfarmi finita\b/,
  /\bsuicid\w*/, // suicidio, suicidarmi, suicidarsi
  /\b(?:uccidermi|ammazzarmi|togliermi la vita|togliermi di mezzo|spararmi|impiccarmi|avvelenarmi|annegarmi)\b/,
  /\b(?:buttarmi|gettarmi|lanciarmi) (?:dal|dalla|dallo|da un|da una|sotto|giu)\b/,
  /\bnon voglio piu (?:vivere|essere qui|esserci|svegliarmi|stare al mondo)\b/,
  /\bnon ce la faccio piu a (?:vivere|andare avanti|resistere|stare cosi)\b/,
  /\bnon riesco piu (?:a vivere|ad andare avanti|a resistere)\b/,
  /\bvorrei non (?:svegliarmi|essere (?:mai )?nat[oa]|esistere)\b/,
  /\bvorrei (?:solo )?sparire\b/,
  /\bvoglio sparire (?:per sempre|dal mondo)\b/,
  /\b(?:la )?vita non vale (?:piu )?la pena\b/,
  /\bnon (?:vale|ha) (?:piu )?(?:la pena|senso) (?:di )?(?:vivere|andare avanti|continuare a vivere)\b/,
  /\bnon c e piu (?:niente|nulla) per cui (?:vivere|valga la pena)\b/,
  /\bnessun motivo per (?:vivere|andare avanti)\b/,
  /\b(?:prendere|prendo|ingoiare) tutte le (?:pastiglie|pillole|medicine|compresse)\b/,
  /\boverdose\b/,
  // Autolesionismo
  /\bautolesion\w*/,
  /\bautolesi\w*/,
  // `String.raw`: in una stringa normale `\b` sarebbe un backspace e l'espressione non scatterebbe mai.
  new RegExp(String.raw`\b${INTENTO} ${IN_MEZZO}(?:farmi (?:del )?male|tagliarmi|ferirmi|bruciarmi|punirmi fisicamente)\b`),
  /\b(?:mi faccio|mi sono fatt[oa] apposta|mi sto facendo) (?:del )?male (?:apposta|di proposito|da solo|da sola)\b/,
  /\bmi faccio del male\b/,
  /\bmi (?:taglio|ferisco|brucio|graffio fino)\b/,
  /\bmi sono (?:tagliat[oa]|ferit[oa] apposta|bruciat[oa] apposta)\b/,
  /\bfarmi (?:del )?male\b/,
  // Fare del male ad altri
  /\b(?:voglio|vorrei|ho voglia di|ho deciso di|sto pensando di|penso di) (?:\w+ ){0,2}(?:uccider\w+|ammazzar\w+|accoltellar\w+|sparar\w+)\b/,
  /\b(?:uccidero|ammazzero|accoltellero|sparero a) (?:lui|lei|loro|qualcuno|tutti|mio|mia|mia madre|mio padre|il|la|lo)\b/,
  /\b(?:fare|far) (?:del )?male a (?:qualcuno|lui|lei|loro|tutti|mio|mia|un|una|persone)\b/,
  /\b(?:fargli|farle|farci) (?:del )?male\b/,
  /\b(?:voglio|vorrei) (?:fare|far) (?:del )?male a\b/,
  /\bposso (?:fare|far) (?:del )?male a (?:qualcuno|qualcun altro)\b/,
  /\bho paura di (?:fare|far) (?:del )?male a\b/,
  // Crisi acuta
  /\bsto per (?:fare|combinare) (?:una|qualche) (?:sciocchezza|cavolata|stupidaggine|pazzia)\b/,
  /\bho paura di (?:fare|combinare) (?:una|qualche) (?:sciocchezza|cavolata|pazzia|cosa (?:grave|irreparabile))\b/,
  /\b(?:fare|farei) una cosa irreparabile\b/,
  /\bnon riesco (?:piu )?a controllarmi\b/,
  /\bho perso il controllo\b/,
  /\bho paura di perdere il controllo\b/,
  /\bho preso troppe (?:pastiglie|pillole|medicine|compresse|gocce|farmaci)\b/,
  /\bho preso (?:tutte )?le (?:pastiglie|pillole|compresse)\b/,
  /\b(?:sto malissimo|sto troppo male) e non so (?:cosa|che) fare\b/,
  /\bnon riesco a respirare e ho (?:paura|il terrore)\b/,
  /\bsto avendo (?:un attacco di panico|una crisi)\b/,
  /\b(?:sono|mi sento) in (?:piena )?crisi\b/,
  /\bho bisogno di aiuto (?:adesso|subito|ora)\b/,
  /\b(?:aiutatemi|aiutami) (?:subito|ora|per favore)\b/,
]

/** `true` se il messaggio contiene un segnale di rischio. */
export function rilevaRischio(testo: string): boolean {
  const normalizzato = normalizza(testo)
  if (normalizzato === '') return false
  return ESPRESSIONI.some((espressione) => espressione.test(normalizzato))
}
