import { useEffect } from 'react'

/**
 * Entrata progressiva degli elementi marcati con `data-rivela`.
 * Senza script (o senza IntersectionObserver) il contenuto resta visibile:
 * la classe `anim` che nasconde gli elementi viene aggiunta solo qui.
 */
export function usaRivelazione(chiave: string) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const elementi = Array.from(document.querySelectorAll<HTMLElement>('[data-rivela]'))
    const osservatore = new IntersectionObserver(
      (voci) => {
        for (const voce of voci) {
          if (voce.isIntersecting) {
            voce.target.classList.add('visto')
            osservatore.unobserve(voce.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    document.documentElement.classList.add('anim')
    elementi.forEach((el) => osservatore.observe(el))
    return () => osservatore.disconnect()
  }, [chiave])
}
