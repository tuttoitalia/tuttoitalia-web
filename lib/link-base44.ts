// I vecchi articoli rimandano ai concorsi di Base44 (concorsi.tuttoitalia.ch), spento il 15.10.2026:
//   concorsi.tuttoitalia.ch  e  /contest              → l'elenco dei concorsi sul sito (www.tuttoitalia.ch/concorsi)
//   /DettaglioEvento?id=<id Base44 dell'evento>        → la scheda dello stesso evento nel calendario (si cerca per base44Id),
//                                                        altrimenti l'elenco dei concorsi
// Si riscrive quando il sito legge gli articoli (lib/content.ts), non nel file: il testo arriva dal gestionale e
// ad ogni sincronizzazione tornerebbe com'era. Dei concorsi finiti non c'e' piu' una pagina: l'elenco e' la
// destinazione piu' vicina (mostra quelli in corso e l'archivio dei vincitori).
import { eventiConArchivio, eventoUrl } from './eventi'

const DOMINIO = /concorsi\.tuttoitalia\.ch/i
const ELENCO = 'https://www.tuttoitalia.ch/concorsi'

let _perBase44Id: Map<string, string> | null = null
function schedaEvento(id: string): string | null {
  if (!_perBase44Id) {
    _perBase44Id = new Map()
    try {
      for (const e of eventiConArchivio()) if (e.base44Id) _perBase44Id.set(e.base44Id.toLowerCase(), eventoUrl(e.slug))
    } catch { /* eventi non leggibili: tutti i link vanno all'elenco dei concorsi */ }
  }
  return _perBase44Id.get(id.toLowerCase()) ?? null
}

/** `resto` = percorso e parametri dopo il dominio ("" per la radice). */
function nuovoIndirizzo(resto: string): string {
  const evento = /^\/dettaglioevento\b.*?(?:\?|&(?:amp;)?)id=([0-9a-f]{24})/i.exec(resto)
  return (evento && schedaEvento(evento[1])) || ELENCO
}

/** HTML di un articolo con i link a concorsi.tuttoitalia.ch portati sul sito nuovo (l'HTML senza quei link torna identico). */
export function riscriviLinkBase44(html: string): string {
  if (!DOMINIO.test(html)) return html
  return html
    // indirizzi completi (negli href e scritti come testo)
    .replace(/https?:\/\/concorsi\.tuttoitalia\.ch(\/[^\s"'<>]*)?/gi, (_m, resto?: string) => nuovoIndirizzo(resto ?? ''))
    // il dominio scritto come testo del link (">> concorsi.tuttoitalia.ch"): fuori dai tag, per non toccare gli attributi
    .replace(/(<[^>]*>)|concorsi\.tuttoitalia\.ch/gi, (m, tag?: string) => tag ?? 'tuttoitalia.ch/concorsi')
}
