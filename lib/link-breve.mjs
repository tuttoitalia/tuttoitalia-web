// Link brevi di tuttoitalia.ch: https://tuttoitalia.ch/n/<codice> per gli articoli e
// https://tuttoitalia.ch/e/<codice> per gli eventi (public/link-breve.php fa il 301).
// Il codice viene dall'id, non dallo slug: resta valido anche se cambia il titolo.
// Stesso calcolo di tuttoitalia-platform/src/lib/link-breve.ts (bottone «Copia link breve»
// del gestionale): se cambia uno, va cambiato anche l'altro.
import { createHash } from 'crypto'

export const LUNGHEZZA_CODICE = 7
const SPAZIO = 36 ** LUNGHEZZA_CODICE // 78.364.164.096 codici possibili

export function codiceBreve(id) {
  const hex = createHash('sha1').update(String(id)).digest('hex')
  return (parseInt(hex.slice(0, 10), 16) % SPAZIO).toString(36).padStart(LUNGHEZZA_CODICE, '0')
}
