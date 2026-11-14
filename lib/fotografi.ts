// Fotografi di tuttoItalia (gestionale: Articoli > Fotografi, impostazioni.fotografi), copiati in
// content/fotografi.json da scripts/sync_nuovo_sito.mjs. Le gallerie hanno i loro slug in
// articolo.fotografi (lib/foto.ts). Pagine: /fotografi/<slug> nelle 4 lingue
// (components/fotografi/PaginaFotografo.tsx) e la sezione «I nostri fotografi» in Chi siamo.
import fs from 'fs'
import path from 'path'

export type L4 = 'it' | 'de' | 'fr' | 'en'
export type FotografoProfilo = {
  slug: string
  nome: string
  foto: string | null
  bio: Partial<Record<L4, string>>
  /** dove lavora: paese (CH, DE, FR, AT, IT) e comune, col nome del comune nelle 4 lingue */
  paese?: string | null
  comune?: string | null
  comune_l?: Partial<Record<L4, string>>
  /** fotografo esterno: ha la sua pagina e la firma negli articoli, non sta in Chi siamo */
  esterno?: boolean
  sito: string | null
  instagram: string | null
  facebook: string | null
  altro: string | null
}

let _f: FotografoProfilo[] | null = null
export function fotografi(): FotografoProfilo[] {
  if (!_f) {
    try {
      const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'fotografi.json'), 'utf-8'))
      _f = Array.isArray(d) ? d.filter(f => f && f.slug && f.nome) : []
    } catch { _f = [] }
  }
  return _f!
}
export const fotografoBySlug = (slug: string) => fotografi().find(f => f.slug === slug)

const PREF: Record<L4, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
export const fotografoPath = (slug: string, lang: L4) => `${PREF[lang]}/fotografi/${slug}`
const PAESE_L: Record<string, Record<L4, string>> = {
  CH: { it: 'Svizzera', de: 'Schweiz', fr: 'Suisse', en: 'Switzerland' },
  DE: { it: 'Germania', de: 'Deutschland', fr: 'Allemagne', en: 'Germany' },
  FR: { it: 'Francia', de: 'Frankreich', fr: 'France', en: 'France' },
  AT: { it: 'Austria', de: 'Österreich', fr: 'Autriche', en: 'Austria' },
  IT: { it: 'Italia', de: 'Italien', fr: 'Italie', en: 'Italy' },
}
export const comuneFotografo = (f: FotografoProfilo, lang: L4) => f.comune_l?.[lang] || f.comune || ''
export const paeseFotografo = (f: FotografoProfilo, lang: L4) => (f.paese && PAESE_L[f.paese]?.[lang]) || ''
/** «Winterthur, Svizzera» nella lingua della pagina; vuoto se il luogo non c'e'. */
export const luogoFotografo = (f: FotografoProfilo, lang: L4) => [comuneFotografo(f, lang), paeseFotografo(f, lang)].filter(Boolean).join(', ')
export const bioFotografo =(f: FotografoProfilo, lang: L4) => f.bio[lang] || f.bio.it || ''
