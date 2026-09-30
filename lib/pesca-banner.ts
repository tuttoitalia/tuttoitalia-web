// Rotazione dei banner a ogni caricamento: ogni spazio pesca UN banner fra quelli che
// l'ad-server (my.tuttoitalia.ch/api/pubblico/banner) gli assegna, secondo il `peso` =
// quota di caricamenti in cui deve uscire (copertura della campagna: totale 1, media 0.5,
// leggera 0.25...). Se i pesi sommano meno di 1, nella parte restante esce il banner di
// riempimento (null). Se sommano 1 o piu', si alternano in proporzione.
// Banner senza peso (campagne a posizione fissa, reti esterne) valgono 1.
export function pescaBanner<T extends { peso?: number }>(lista: T[], caso: number = Math.random()): T | null {
  if (!lista.length) return null
  const pesi = lista.map(b => (typeof b.peso === 'number' && b.peso > 0 ? b.peso : typeof b.peso === 'number' ? 0 : 1))
  const totale = pesi.reduce((s, p) => s + p, 0)
  if (totale <= 0) return null
  const scala = Math.max(1, totale) // sotto 1: resta spazio per il riempimento
  let x = caso * scala
  for (let i = 0; i < lista.length; i++) {
    if (x < pesi[i]) return lista[i]
    x -= pesi[i]
  }
  return null // quota libera: banner di riempimento
}
