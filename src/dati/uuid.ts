const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Un id che non è un uuid non può esistere: Postgres lo rifiuterebbe con un errore tecnico. */
export function eUuid(id: string): boolean {
  return UUID.test(id)
}
