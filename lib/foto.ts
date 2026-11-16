// Gallerie fotografiche del sito: una sola galleria per NOTIZIA, quella dell'articolo italiano.
//  - tutteLeFoto(): voci della pagina www.tuttoitalia.ch/foto, senza doppioni fra lingue
//  - galleriaArticolo(a): le foto da mostrare in un articolo; le versioni de/fr/en usano la
//    galleria della versione italiana (si gestisce una volta sola, in my.tuttoitalia.ch/admin/sito/gallerie)
// Le versioni linguistiche si riconoscono come nel gestionale (tuttoitalia-platform/src/lib/galleria-gruppo.ts,
// tenere uguali): collegamenti fra traduzioni, stessa firma della galleria, oppure lingue diverse con
// almeno meta' delle foto in comune e date entro 60 giorni (mai due articoli della stessa lingua).
import { tuttiArticoli, traduzioniDi, type Articolo } from '@/lib/content'
import { tutteGallerie, galleriaInLingua, type Galleria } from '@/lib/gallerie'
import { cittaSvizzere } from '@/lib/tag-norm'
import { eventiConArchivio, type Evento } from '@/lib/eventi'
import { paroleFoto, fuocoFoto } from '@/lib/foto-meta'
import { fotografoBySlug } from '@/lib/fotografi'

export type VoceFoto = {
  chiave: string
  titolo: string
  href: string
  copertina: string | null
  /** punto di ritaglio della copertina scelto nel gestionale (object-position), se c'e' */
  fuoco?: string
  numero: number
  /** AAAA-MM-GG */
  data: string | null
  anno: string | null
  categoria: string | null
  /** tag dell'articolo (stessi della pagina /tags/<slug>) */
  tag: { name: string; slug: string }[]
  /** citta' svizzere della galleria, nome nella lingua della pagina */
  citta: string[]
  /** parole chiave piu' frequenti delle singole foto (per la ricerca) */
  parole: string
  /** due foto dall'interno della galleria, per l'anteprima sopra la copertina */
  extra: string[]
  /** esce nella pagina /foto anche con meno di 10 foto (spunta nel gestionale, foto_meta.galleria_sempre) */
  sempre?: boolean
}

export { FOTO_MINIME, galleriaVera } from '@/lib/foto-regole'

function coreImg(url: string): string {
  let f = (url || '').split('/').pop() || ''
  for (let i = 0; i < 4; i++) { const g = f.replace(/%25/gi, '%'); if (g === f) break; f = g }
  f = f.replace(/%[0-9a-f]{2}/gi, m => { try { return decodeURIComponent(m) } catch { return '' } })
  f = f.replace(/\.[a-z0-9]{2,5}$/i, '')
  f = f.replace(/^([0-9a-f]{24}_)+/i, '')
  return f.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

const fotoDi = (a: Articolo) => (a.gallery || []).filter(u => typeof u === 'string' && u)

let _gruppi: Articolo[][] | null = null
function gruppi(): Articolo[][] {
  if (!_gruppi) _gruppi = calcolaGruppi()
  return _gruppi
}
function calcolaGruppi(): Articolo[][] {
  const conG = tuttiArticoli().filter(a => fotoDi(a).length)
  const idx = new Map(conG.map((a, i) => [a.slug, i]))
  const padre = conG.map((_, i) => i)
  const trova = (i: number): number => (padre[i] === i ? i : (padre[i] = trova(padre[i])))
  const unisci = (a: number, b: number) => { const x = trova(a), y = trova(b); if (x !== y) padre[y] = x }
  const nuclei = conG.map(a => new Set(fotoDi(a).map(coreImg).filter(Boolean)))

  // 1. traduzioni collegate
  conG.forEach((a, i) => { for (const s of Object.values(traduzioniDi(a.slug) || {})) if (s && idx.has(s)) unisci(i, idx.get(s)!) })
  // 2. stessa firma
  const perFirma = new Map<string, number>()
  conG.forEach((_, i) => { const f = [...nuclei[i]].sort().join('|'); if (!f) return; if (perFirma.has(f)) unisci(perFirma.get(f)!, i); else perFirma.set(f, i) })
  // 3. foto in comune fra lingue diverse, le coppie piu' simili per prime, mai due della stessa lingua
  const perNucleo = new Map<string, number[]>()
  nuclei.forEach((s, i) => s.forEach(c => { const l = perNucleo.get(c) || []; l.push(i); perNucleo.set(c, l) }))
  const giorni = (a?: string | null, b?: string | null) => (a && b ? Math.abs(Date.parse(a.slice(0, 10)) - Date.parse(b.slice(0, 10))) / 864e5 : 0)
  const visti = new Set<string>()
  const coppie: [number, number, number][] = []
  for (const lista of perNucleo.values()) {
    if (lista.length < 2 || lista.length > 20) continue
    for (let x = 0; x < lista.length; x++) for (let y = x + 1; y < lista.length; y++) {
      const a = lista[x], b = lista[y], k = a < b ? `${a}|${b}` : `${b}|${a}`
      if (visti.has(k)) continue
      visti.add(k)
      if (conG[a].lang === conG[b].lang || giorni(conG[a].date, conG[b].date) > 60) continue
      let comuni = 0
      for (const c of nuclei[a]) if (nuclei[b].has(c)) comuni++
      const quota = comuni / Math.min(nuclei[a].size, nuclei[b].size)
      if (quota >= 0.5) coppie.push([quota, a, b])
    }
  }
  const lingue = new Map<number, Set<string>>()
  const lingueDi = (i: number) => { const r = trova(i); if (!lingue.has(r)) lingue.set(r, new Set(conG.map((x, j) => (trova(j) === r ? x.lang : '')).filter(Boolean))); return lingue.get(r)! }
  for (const [, a, b] of coppie.sort((x, y) => y[0] - x[0])) {
    const ra = trova(a), rb = trova(b)
    if (ra === rb) continue
    const la = lingueDi(a), lb = lingueDi(b)
    if ([...la].some(l => lb.has(l))) continue
    unisci(a, b)
    const unite = new Set([...la, ...lb]); lingue.delete(ra); lingue.delete(rb); lingue.set(trova(a), unite)
  }
  const m = new Map<number, Articolo[]>()
  conG.forEach((a, i) => { const g = m.get(trova(i)) || []; g.push(a); m.set(trova(i), g) })
  return [...m.values()]
}

// «Non far comparire le foto nella galleria» (gestionale, foto_meta.galleria_nascosta, 03.11.2026): la spunta
// su una versione toglie la notizia intera dalla pagina /foto, dalle pagine /foto/<slug> in tutte le lingue
// e dai fotografi. Le foto restano nell'articolo (galleriaArticolo non guarda la spunta).
const nascosta = (l: Articolo[]) => l.some(x => x.galleria_nascosta)
let _nascosti: Set<string> | null = null
/** Slug degli articoli (tutte le lingue) la cui galleria non deve uscire nelle pagine Foto. */
export function galleriaNascosta(slug: string): boolean {
  _nascosti ??= new Set(gruppi().filter(nascosta).flat().map(x => x.slug))
  return _nascosti.has(slug)
}

// la versione di riferimento di ogni notizia: l'italiana, altrimenti quella con piu' foto
const riferimento = (l: Articolo[]) => l.find(x => x.lang === 'it') || [...l].sort((x, y) => fotoDi(y).length - fotoDi(x).length)[0]
// La versione di una notizia in una lingua. Con due traduzioni nella stessa lingua (doppioni di
// «Traduci + collega», 16.11.2026) vale quella collegata alla versione di riferimento.
function inLingua(l: Articolo[], lang: string): Articolo | undefined {
  const ref = riferimento(l)
  if (ref.lang === lang) return ref
  const s = (traduzioniDi(ref.slug) as Record<string, string | undefined> | null)?.[lang]
  return (s ? l.find(x => x.slug === s && x.lang === lang) : undefined) || l.find(x => x.lang === lang)
}

let perSlug: Map<string, string[]> | null = null
/** Foto della galleria da mostrare nell'articolo: quelle della versione italiana se esiste. */
export function galleriaArticolo(a: Articolo): string[] {
  if (!perSlug) {
    perSlug = new Map()
    for (const g of gruppi()) { const foto = fotoDi(riferimento(g)); for (const x of g) perSlug.set(x.slug, foto) }
  }
  const proprie = perSlug.get(a.slug) || fotoDi(a)
  // senza foto sue: quelle della galleria del gestionale collegata all'articolo (Cirano, 14.11.2026)
  return proprie.length ? proprie : (galleriaCollegata(a)?.foto || [])
}

// Galleria del gestionale collegata a un articolo (web_gallerie.foto_meta.articolo, sempre l'articolo italiano):
// vale per l'articolo e per tutte le sue traduzioni.
let _collegate: Map<string, Galleria> | null = null
const idDi = new Map<string, string>()
export function galleriaCollegata(a: Articolo): Galleria | undefined {
  if (!_collegate) {
    _collegate = new Map()
    for (const g of tutteGallerie()) if (g.articoloId && g.foto.length) _collegate.set(g.articoloId, g)
    if (_collegate.size) for (const x of tuttiArticoli()) if (x.id) idDi.set(x.slug, String(x.id))
  }
  if (!_collegate.size) return undefined
  const it = a.lang === 'it' ? a.slug : traduzioniDi(a.slug)?.it
  const ids = [a.id, it ? idDi.get(it) : undefined].filter(Boolean).map(String)
  for (const id of ids) { const g = _collegate.get(id); if (g) return g }
  return undefined
}

/** Tag di una foto della galleria collegata, nella lingua dell'articolo. */
export function altGalleriaCollegata(a: Articolo, url: string): string | null {
  const m = galleriaCollegata(a)?.alt?.[url]
  return m ? (m[a.lang as L4] || m.it || null) : null
}

/** Articolo collegato a una galleria del gestionale, nella lingua chiesta (se tradotto). */
function articoloDellaGalleria(g: Galleria, lang: L4): string | null {
  if (!g.articoloId) return null
  const it = tuttiArticoli().find(x => String(x.id) === g.articoloId)
  if (!it) return null
  if (lang === it.lang) return `/news/${it.slug}`
  const s = traduzioniDi(it.slug)?.[lang]
  return s ? `/news/${s}` : null
}

// Citta' svizzere: le 15 di lib/tag-norm.ts piu' qualche localita' dove si fanno spesso eventi italiani
type L4 = 'it' | 'de' | 'fr' | 'en'
const ALTRE: { varianti: string[]; nome: Record<L4, string> }[] = [
  ['Locarno'], ['Ascona'], ['Mendrisio'], ['Chiasso'], ['Montreux'], ['Aarau'], ['Baden'], ['Olten'], ['Thun', 'Thoune'], ['Wettingen'],
  ['Würenlos', 'Wurenlos'], ['Spreitenbach'], ['Dietikon'], ['Martigny'], ['Yverdon'], ['Kreuzlingen'],
].map(v => ({ varianti: v, nome: { it: v[0], de: v[0], fr: v[0], en: v[0] } }))
ALTRE.push({ varianti: ['zugo', 'zug', 'zoug'], nome: { it: 'Zugo', de: 'Zug', fr: 'Zoug', en: 'Zug' } })
const norm = (s: string) => ` ${s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `
const TUTTE_CITTA = [...cittaSvizzere().map(c => ({ varianti: c.varianti, nome: c.nome as Record<L4, string> })), ...ALTRE]
  .map(c => ({ ...c, cerca: c.varianti.map(v => norm(v)) }))
export function cittaDi(testo: string, lang: L4): string[] {
  const t = norm(testo)
  return TUTTE_CITTA.filter(c => c.cerca.some(v => t.includes(v))).map(c => c.nome[lang] || c.nome.it)
}

// le 10 parole chiave piu' frequenti fra le foto di una galleria, in una stringa per la ricerca
function paroleGalleria(foto: string[]): string {
  const conta = new Map<string, number>()
  for (const u of foto) for (const p of paroleFoto(u)) conta.set(p, (conta.get(p) || 0) + 1)
  return [...conta].sort((x, y) => y[1] - x[1]).slice(0, 10).map(([p]) => p).join(' ')
}

const cache = new Map<string, VoceFoto[]>()

/** Voci della pagina /foto nella lingua `lang`: una per notizia (la versione in quella lingua, se c'e'). */
export function tutteLeFoto(lang: L4 = 'it'): VoceFoto[] {
  if (cache.has(lang)) return cache.get(lang)!
  const articoli: VoceFoto[] = gruppi().filter(l => !nascosta(l)).map(l => {
    const ref = riferimento(l)
    const a = inLingua(l, lang) || ref
    const foto = fotoDi(ref)
    const tag = (a.tags || []).filter(t => t?.name && t?.slug).slice(0, 8)
    const data = (a.date || '').slice(0, 10) || null
    return {
      chiave: `a:${ref.slug}`, titolo: a.title, href: percorsoGalleria(a),
      copertina: foto[0] || a.image || a.thumb || null, numero: foto.length,
      ...(foto[0] && fuocoFoto(foto[0]) ? { fuoco: fuocoFoto(foto[0])! } : {}),
      data, anno: data ? data.slice(0, 4) : null,
      categoria: (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim() || null,
      tag, citta: cittaDi(`${a.title} ${a.subtitle || ''} ${tag.map(t => t.name).join(' ')}`, lang),
      parole: paroleGalleria(foto),
      extra: foto.slice(1, 3),
      ...(l.some(x => x.galleria_sempre) ? { sempre: true } : {}),
    }
  })
  // gallerie senza articolo: le 5 del vecchio sito (solo italiano) e quelle create nel gestionale (4 lingue)
  const vecchie: VoceFoto[] = tutteGallerie().map(g => ({
    chiave: `g:${g.slug}`, titolo: galleriaInLingua(g, lang).titolo, href: galleriaInLingua(g, lang).href, copertina: g.copertina, numero: g.foto.length,
    ...(g.copertina && fuocoFoto(g.copertina) ? { fuoco: fuocoFoto(g.copertina)! } : {}),
    data: g.data, anno: g.data ? g.data.slice(0, 4) : null, categoria: null,
    tag: (g.parole || []).slice(0, 6).map(p => ({ name: p, slug: '' })),
    citta: cittaDi(`${g.titolo} ${g.luogo || ''}`, lang),
    parole: paroleGalleria(g.foto),
    extra: g.foto.slice(1, 3),
    ...(g.visibilita === 'sempre' ? { sempre: true } : {}),
  }))
  // una foto sola non e' una galleria (di solito e' la locandina): sul sito si mostrano solo da 2 in su
  const out = [...articoli, ...vecchie].filter(v => v.numero >= 2).sort((x, y) => String(y.data || '').localeCompare(String(x.data || '')))
  cache.set(lang, out)
  return out
}

/** Numeri per la testata della pagina: gallerie (eventi), citta' svizzere, foto pubblicate, anni. */
export function numeriFoto(voci: VoceFoto[]) {
  return {
    gallerie: voci.length,
    citta: new Set(voci.flatMap(v => v.citta)).size,
    foto: voci.reduce((s, v) => s + v.numero, 0),
    anni: [...new Set(voci.map(v => v.anno).filter((x): x is string => !!x))].sort().reverse(),
  }
}

// ── Pagine galleria /foto/<slug> (e /de /fr /en): una per notizia e per lingua ──────────────
const PREF: Record<string, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
const percorsoGalleria = (a: { lang: string; slug: string }) => `${PREF[a.lang] ?? ''}/foto/${a.slug}`

export type PaginaGalleria = {
  lang: L4; slug: string; titolo: string; sottotitolo: string | null
  foto: string[]; data: string | null; citta: string[]; tag: { name: string; slug: string }[]
  categoria: string | null
  /** articolo da cui viene la galleria (null per quelle del vecchio sito) */
  articolo: string | null
  /** evento fotografato (id del calendario), se riconosciuto */
  eventoId: string | null
  /** copertina dell'articolo, per il riquadro riassuntivo */
  copertina: string | null
  fotografo: string | null
  /** slug dei fotografi (content/fotografi.json) assegnati nel gestionale; vuoto per le gallerie del vecchio sito */
  fotografi: string[]
  /** stessa galleria nelle altre lingue: lingua -> percorso */
  lingue: Partial<Record<L4, string>>
  /** titolo per Google e meta description scritti nel gestionale (solo gallerie senza articolo) */
  seo?: { titolo: string | null; meta: string | null }
}

// L'evento fotografato: quello del box dell'articolo, altrimenti un evento del calendario il cui
// nome (prima parte del titolo, almeno 4 lettere) e' nel titolo dell'articolo e che si e' svolto
// nei 10 giorni prima dell'articolo (le foto escono dopo la serata) o il giorno stesso.
let _eventi: Evento[] | null = null
function eventoFotografato(a: Articolo): string | null {
  const scelto = (a as { box_cta?: { evento_id?: string | null } | null }).box_cta?.evento_id
  if (scelto) return scelto
  const giorno = (a.date || '').slice(0, 10)
  if (!giorno) return null
  _eventi ??= eventiConArchivio()
  const titolo = norm(a.title)
  const t0 = Date.parse(giorno)
  let migliore: Evento | null = null
  for (const e of _eventi) {
    if (!e.date) continue
    const giorni = (t0 - Date.parse(e.date)) / 864e5
    if (giorni < 0 || giorni > 10) continue
    const nome = norm(e.title.split(/\s[-–:|]\s|:/)[0])
    if (nome.trim().length < 4 || !titolo.includes(nome)) continue
    if (!migliore || (e.date > (migliore.date || ''))) migliore = e
  }
  return migliore?.id ?? null
}

let _pagine: Map<string, PaginaGalleria> | null = null
function pagine(): Map<string, PaginaGalleria> {
  if (_pagine) return _pagine
  const out = new Map<string, PaginaGalleria>()
  for (const g of gruppi()) {
    if (nascosta(g)) continue
    const ref = riferimento(g)
    const foto = fotoDi(ref)
    if (foto.length < 2) continue
    const perLingua = new Map<string, Articolo>()
    for (const lg of ['it', 'de', 'fr', 'en']) { const x = inLingua(g, lg); if (x) perLingua.set(lg, x) }
    for (const x of g) if (!perLingua.has(x.lang)) perLingua.set(x.lang, x)
    const lingue = Object.fromEntries([...perLingua.values()].map(x => [x.lang, percorsoGalleria(x)])) as Partial<Record<L4, string>>
    // fotografi: quelli del registro (un fotografo tolto dal registro non compare piu')
    const fotografi = [...new Set(g.flatMap(x => x.fotografi || []))].filter(s => fotografoBySlug(s))
    const nomiFotografi = fotografi.map(s => fotografoBySlug(s)!.nome).join(', ') || null
    // una pagina per ogni articolo del gruppo: anche un doppione di lingua tiene la sua /foto/<slug>
    for (const a of g) {
      const lang = a.lang as L4
      const tag = (a.tags || []).filter(t => t?.name && t?.slug).slice(0, 10)
      out.set(`${lang}:${a.slug}`, {
        lang, slug: a.slug, titolo: a.title, sottotitolo: a.subtitle || null, foto,
        data: (a.date || '').slice(0, 10) || null, tag,
        citta: cittaDi(`${a.title} ${a.subtitle || ''} ${tag.map(t => t.name).join(' ')}`, lang),
        categoria: (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim() || null,
        articolo: `/news/${a.slug}`, eventoId: eventoFotografato(ref), copertina: ref.image || ref.thumb || foto[0], fotografo: nomiFotografi, fotografi, lingue,
      })
    }
  }
  // gallerie senza articolo: quelle del vecchio sito solo in italiano, quelle del gestionale in tutte e 4 le lingue
  for (const g of tutteGallerie()) {
    if (g.foto.length < 2) continue
    const lingueG: L4[] = g.gestionale ? ['it', 'de', 'fr', 'en'] : ['it']
    const lingue = Object.fromEntries(lingueG.map(l => [l, galleriaInLingua(g, l).href])) as Partial<Record<L4, string>>
    for (const l of lingueG) {
      const t = galleriaInLingua(g, l)
      out.set(`${l}:${g.slug}`, {
        lang: l, slug: g.slug, titolo: t.titolo, sottotitolo: t.descrizione, foto: g.foto, data: g.data,
        citta: cittaDi(`${g.titolo} ${g.luogo || ''}`, l), tag: (g.chiave?.length ? g.chiave : (g.parole || [])).slice(0, 8).map(p => ({ name: p, slug: '' })),
        ...(g.seo?.[l] ? { seo: g.seo[l] } : {}),
        categoria: null, articolo: articoloDellaGalleria(g, l), eventoId: g.eventoId, copertina: g.copertina, fotografo: g.fotografo || (g.fotografi || []).map(f => fotografoBySlug(f)?.nome).filter(Boolean).join(', ') || null, fotografi: (g.fotografi || []).filter(f => fotografoBySlug(f)), lingue,
      })
    }
  }
  _pagine = out
  return out
}

export const pagineGallerieLingua = (lang: L4) => [...pagine().values()].filter(p => p.lang === lang)
export const paginaGalleria = (lang: L4, slug: string) => pagine().get(`${lang}:${slug}`)
/** Gallerie di un fotografo nella lingua della pagina, dalla piu' recente. */
export const gallerieDelFotografo = (slug: string, lang: L4) =>
  pagineGallerieLingua(lang).filter(p => p.fotografi.includes(slug)).sort((x, y) => (y.data || '').localeCompare(x.data || ''))
