// Pagine delle singole date del tour (Cirano, 24.10.2026): ogni data di un artista del gestionale che
// non ha gia' la sua scheda evento nel calendario ottiene /artisti/<artista>/<citta>-<giorno>-<mese>-<anno>
// (es. /artisti/laura-pausini/bruxelles-25-ottobre-2026), nelle quattro lingue con lo stesso indirizzo.
// Le date gia' nel calendario (Ginevra, Zurigo...) restano sulla loro scheda /eventi/<slug>.
// Pagina: components/artisti/PaginaTappa.tsx. Righe del tour: lib/artista-evento.ts (dateTour).
import { schedaArtista, slugArtisti, datePassateTour, type RigaTour, type SchedaArtista } from './artista-evento'
import { nomeCittaFiltro } from './eventi-i18n'

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

const slugTesto = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** «bruxelles-25-ottobre-2026»: citta' in italiano, giorno, mese, anno (stesso stile degli slug degli eventi). */
export function slugTappa(r: Pick<RigaTour, 'data' | 'citta'>): string {
  const [a, m, g] = r.data.split('-').map(Number)
  return `${slugTesto(nomeCittaFiltro(r.citta, 'it')) || 'data'}-${String(g).padStart(2, '0')}-${MESI[m - 1]}-${a}`
}

/** passata: il concerto c'e' gia' stato, la pagina resta online come archivio (Cirano, 24.10.2026) */
export type Tappa = { artista: SchedaArtista; riga: RigaTour; slug: string; numero: number; totale: number; passata: boolean }

const _cache = new Map<string, SchedaArtista | null>()
function scheda(slug: string) {
  if (!_cache.has(slug)) { try { _cache.set(slug, schedaArtista(slug, { maxArticoli: 6, maxGallerie: 0 })) } catch { _cache.set(slug, null) } }
  return _cache.get(slug)!
}

/** Le date che hanno una pagina propria: tutte quelle senza scheda nel calendario. */
export function righeConPagina(a: SchedaArtista): RigaTour[] {
  return a.date.filter(r => !r.eventoSlug)
}

/** Tutte le pagine delle date, per generateStaticParams e la sitemap. */
export function tutteLeTappe(): { slug: string; tappa: string; aggiunta?: string | null }[] {
  const out: { slug: string; tappa: string; aggiunta?: string | null }[] = []
  for (const s of slugArtisti()) {
    const a = scheda(s)
    if (!a) continue
    const visti = new Set<string>()
    for (const r of [...righeConPagina(a), ...datePassateTour(a.slug)]) {
      const t = slugTappa(r)
      if (visti.has(t)) continue
      visti.add(t)
      out.push({ slug: a.slug, tappa: t, aggiunta: r.aggiunta || null })
    }
  }
  return out
}

/** Dati di una pagina data; null se l'artista o la data non ci sono (piu'). */
export function tappa(slugArtista: string, slugT: string): Tappa | null {
  const a = scheda(slugArtista)
  if (!a) return null
  const i = a.date.findIndex(r => !r.eventoSlug && slugTappa(r) === slugT)
  if (i >= 0) return { artista: a, riga: a.date[i], slug: slugT, numero: i + 1, totale: a.date.length, passata: false }
  const p = datePassateTour(a.slug).find(r => slugTappa(r) === slugT)
  return p ? { artista: a, riga: p, slug: slugT, numero: 0, totale: a.date.length, passata: true } : null
}
