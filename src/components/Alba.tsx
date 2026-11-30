/** Il motivo a tre semicerchi concentrici, in piccolo, per le testate delle pagine. */
export function Alba({ className = '' }: { className?: string }) {
  return (
    <div className={`alba ${className}`.trim()} aria-hidden="true">
      <span className="alba__disco alba__disco--esterno" />
      <span className="alba__disco alba__disco--medio" />
      <span className="alba__disco alba__disco--sole" />
    </div>
  )
}
