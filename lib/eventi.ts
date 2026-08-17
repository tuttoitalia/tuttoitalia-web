import fs from 'fs'
import path from 'path'

// Gli eventi vivono su un sottodominio dedicato: eventi.tuttoitalia.ch
// (URL puliti alla radice: eventi.tuttoitalia.ch/<slug>/). Il route Next resta
// /eventi/[slug]; il packaging di deploy sposta out/eventi/* alla radice del
// sottodominio e riscrive i link interni /eventi/… → /… (vedi scripts/deploy-eventi).
export const EVENTI_BASE = 'https://eventi.tuttoitalia.ch'
// URL nativa della rotta Next (/eventi/[slug]): coincide con file, link e canonical,
// così il routing client di Next funziona senza hack. Il segmento /eventi/ è neutro per la SEO.
export const eventoUrl = (slug: string) => `${EVENTI_BASE}/eventi/${slug}/` // URL pubblica canonica
export const eventoPath = (slug: string) => `/eventi/${slug}/`              // path del route (dev + build)
export const eventoOgImage = (slug: string) => `${EVENTI_BASE}/og/eventi/${slug}.png` // card social brandizzata

export type Evento = {
  id: string
  slug: string
  base44Id: string | null
  title: string
  date: string | null            // YYYY-MM-DD
  dateISO: string | null         // ISO datetime inizio
  endISO: string | null
  time: string | null            // HH:MM
  city: string | null
  venue: string | null
  address: string | null
  country: string
  lat: number | null
  lng: number | null
  category: string | null
  description: string | null     // può contenere HTML
  image: string | null
  ticketUrl: string | null
  ticketUrl2: string | null
  ticketInfo: string | null
  price?: string | null          // prezzo biglietto come testo libero, se noto
  soldOut: boolean
  freeEntry: boolean
  lastTickets: boolean
  mediaPartner: boolean
  nuovo: boolean
  stato: string | null
  seoTitle: string | null
  seoDescription: string | null
}

const FILE = path.join(process.cwd(), 'content', 'eventi.json')

let _ev: Evento[] | null = null
export function tuttiEventi(): Evento[] {
  if (!_ev) {
    _ev = fs.existsSync(FILE)
      ? (JSON.parse(fs.readFileSync(FILE, 'utf-8')) as Evento[])
      : []
    // ordine cronologico crescente (i più imminenti prima)
    _ev.sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  }
  return _ev
}

export function eventoBySlug(slug: string): Evento | undefined {
  return tuttiEventi().find(e => e.slug === slug)
}

// Correlati: stessa città o stessa categoria, futuri, escluso sé stesso.
export function eventiCorrelati(e: Evento, n = 4): Evento[] {
  const others = tuttiEventi().filter(x => x.slug !== e.slug)
  const scored = others
    .map(x => ({
      x,
      score: (x.city && x.city === e.city ? 2 : 0) + (x.category && x.category === e.category ? 1 : 0),
    }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.x)
  // se non bastano, completa con i prossimi in ordine cronologico
  const fill = others.filter(x => !scored.includes(x))
  return [...scored, ...fill].slice(0, n)
}

// Testo semplice ripulito dall'HTML (per meta description / anteprime)
export function testoPiano(html: string | null, max = 160): string {
  if (!html) return ''
  const t = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

// Raggruppa per mese (chiave "YYYY-MM") mantenendo l'ordine cronologico
export function eventiPerMese(): { key: string; label: string; eventi: Evento[] }[] {
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
  const groups = new Map<string, Evento[]>()
  for (const e of tuttiEventi()) {
    const key = (e.date || '0000-00').slice(0, 7)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(e)
  }
  return [...groups.entries()].map(([key, eventi]) => {
    const [y, m] = key.split('-')
    const label = `${MESI[Number(m) - 1] || ''} ${y}`.trim()
    return { key, label: label.charAt(0).toUpperCase() + label.slice(1), eventi }
  })
}
