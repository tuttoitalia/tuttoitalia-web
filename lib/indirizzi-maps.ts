// Bottone «Apri in Google Maps» sotto gli indirizzi degli articoli (Cirano, 27.11.2026, soluzione C:
// https://claude.ai/artifact/WMAgnUGsJSDrBRnwALTYqE). Riconosce una riga con via e numero seguita
// da una riga con NPA svizzero di 4 cifre e citta', e aggiunge il bottone sotto la citta'.
const ETICHETTA: Record<string, string> = {
  it: 'Apri in Google Maps', de: 'In Google Maps öffnen', fr: 'Ouvrir dans Google Maps', en: 'Open in Google Maps',
}
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
const RIGHE = /(^|>|<br\s*\/?>)(\s*)([^<>\n]{0,70}?\p{L}[^<>\n]{1,70}?\s\d{1,3}\s?[a-zA-Z]?)(\s*<br\s*\/?>\s*)((?:CH-)?\d{4}\s+\p{Lu}[^<>\d\n]{1,40}?)(?=\s*(?:<br\s*\/?>|<\/p>|<\/div>))/gu

export function conBottoneMaps(html: string, lang: string) {
  if (!html || html.includes('maps-btn')) return html
  const testo = ETICHETTA[lang] || ETICHETTA.it
  return html.replace(RIGHE, (_m, prima: string, sp: string, via: string, br: string, citta: string) => {
    const pulisci = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
    const q = encodeURIComponent(`${pulisci(via)}, ${pulisci(citta)}`)
    return `${prima}${sp}${via}${br}${citta}<br><a class="maps-btn" href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">${PIN}${testo}</a>`
  })
}
