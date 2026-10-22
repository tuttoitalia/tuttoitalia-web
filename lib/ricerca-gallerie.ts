// Gallerie fotografiche per la pagina Ricerca (Cirano, 22.10.2026: nei risultati si deve capire
// cos'e' una galleria, cos'e' un articolo e cos'e' un evento). Una voce per galleria di /foto nella
// lingua della pagina: indirizzo, titolo, data, numero di foto, prime 3 foto e testo cercabile.
// Il campo `a` e' lo slug dell'articolo: la galleria si mostra dentro la riga dell'articolo.
import { tutteLeFoto } from '@/lib/foto'

type L4 = 'it' | 'de' | 'fr' | 'en'
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

export function gallerieRicerca(lang: L4) {
  return tutteLeFoto(lang).map(v => ({
    u: v.href,
    a: v.chiave.startsWith('a:') ? v.href.split('/foto/')[1] : null,
    t: v.titolo,
    d: v.data || '',
    n: v.numero,
    cy: v.citta[0] || '',
    f: [v.copertina, ...v.extra].filter(Boolean).slice(0, 3),
    k: norm(`${v.titolo} ${v.categoria || ''} ${v.citta.join(' ')} ${v.tag.map(x => x.name).join(' ')} ${v.parole}`),
  }))
}

export function rispostaGallerie(lang: L4) {
  return new Response(JSON.stringify(gallerieRicerca(lang)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
}
