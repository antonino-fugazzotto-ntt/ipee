import type { CSSProperties } from 'react'
import { FOTO, type FotoId } from '../config/foto'

/** Tutte le fotografie salvate in src/assets/foto/, risolte da Vite (url con hash). */
const FILE = import.meta.glob<string>('../assets/foto/*.{jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

function urlDi(file: string): string | undefined {
  return FILE[`../assets/foto/${file}`]
}

/** Le forme sono tutte il motivo dell'Istituto: il semicerchio che sorge. */
export type FormaFoto = 'arco' | 'semi' | 'disco'

interface Props {
  id: FotoId
  forma?: FormaFoto
  className?: string
  /** Prima immagine visibile della pagina: priorità di caricamento alta */
  priorita?: boolean
  /** Immagine puramente ornamentale (già nascosta agli assistivi): alt vuoto */
  decorativa?: boolean
}

/**
 * Fotografia dentro la forma del motivo. Se il file non c'è ancora, mostra un
 * campo di colore piatto con lo stesso testo alternativo.
 */
export function Foto({ id, forma = 'arco', className = '', priorita = false, decorativa = false }: Props) {
  const def = FOTO[id]
  const url = urlDi(def.file)
  const classi = `foto foto--${forma} ${className}`.trim()

  return (
    <div className={classi} style={{ '--tono': `var(--${def.tono})` } as CSSProperties}>
      {url ? (
        <img
          src={url}
          alt={decorativa ? '' : def.alt}
          decoding="async"
          fetchPriority={priorita ? 'high' : 'auto'}
        />
      ) : (
        <span className="foto__segnaposto" role="img" aria-label={def.alt} />
      )}
    </div>
  )
}
