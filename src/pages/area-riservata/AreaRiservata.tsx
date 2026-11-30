import { PaginaSegnaposto } from '../../components/PaginaSegnaposto'

/** Segnaposto per tutte le rotte `/area-riservata/*`; la protezione con login arriva dopo. */
export function AreaRiservata() {
  return (
    <PaginaSegnaposto
      titolo="Area riservata"
      introduzione="Panoramica, Piano di attività, Esercizi e Assistente saranno qui."
    />
  )
}
