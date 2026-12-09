/**
 * impostazioni.ts
 *
 * Menu, home e speciali arrivano dal gestionale (my.tuttoitalia.ch, tabella
 * sito_impostazioni). Durante la ricostruzione `scripts/sync-impostazioni.mjs`
 * li scarica dentro `content/impostazioni.json`, che qui viene importato come
 * un qualsiasi modulo: cosi' funziona anche nei componenti client, dove non si
 * puo' leggere dal disco.
 *
 * Se il gestionale non risponde, resta l'ultimo file scaricato (o quello
 * versionato nel repo): il sito non si costruisce mai senza menu.
 */
import dati from '@/content/impostazioni.json'
import { senzaTrattinoDeep } from './senza-trattino.mjs'
import { paginaSenzaPubblicita } from './pagine-senza-pubblicita'

export type Lang = 'it' | 'de' | 'fr' | 'en'

export type VoceMenu = { slug: string; label: string; visibile?: boolean; /** link libero (pagina, speciale, indirizzo); senza = /rubrica/<slug> */ href?: string }
export type Speciale = {
  slug: string
  lang: Lang
  titolo: string
  sottotitolo?: string
  tag: string
  visibile?: boolean
  inMenu?: boolean
}
export type BlocchiHome = {
  heroEvidenza: boolean
  sezioneVideo: boolean
  boxEventi: boolean
  newsletter: boolean
}

/** Quante notizie mostra ogni sezione della home (si decide nell'Anteprima Home del gestionale). */
export type QuantitaHome = {
  regione: number   // Dalla tua regione
  ultime: number    // Ultime News (accanto alla notizia principale)
  colonna: number   // colonna destra
  videoSettimana: number // Video della settimana scelti nella Regia (scheda Video)
  videoMese: number      // Video del mese scelti nella Regia
  video: number     // altri video: in evidenza, poi gli ultimi pubblicati (dal 03.11.2026; prima era il totale)
  cinema: number    // Al cinema
  rubrica: number   // ogni rubrica in home
}

/** Appuntamento del calendario in cima a una rubrica (gestionale: Menu & Home sito > Appuntamenti). */
export type Appuntamento = {
  id: string
  rubrica: string   // slug italiano della rubrica
  titolo: string
  luogo?: string
  articolo?: string  // slug dell'articolo del bottone «Dettagli»
  giorni: { data: string; dalle?: string; alle?: string }[]
  visibile?: boolean
}

/** Voce di un elenco di link della Regia (scorciatoie sotto il menu, link del footer): id di una voce
 *  fissa del sito (label vuota = nome di serie) oppure voce nuova con il suo indirizzo. */
export type VoceLink = { id: string; label?: string; href?: string; visibile?: boolean }
/** Pagina creata nella Regia del sito: /pagina/<slug> nelle 4 lingue. */
export type PaginaNuova = { slug: string; titolo: Partial<Record<Lang, string>>; testo: Partial<Record<Lang, string>>; visibile?: boolean }

type Impostazioni = {
  scorciatoie?: Partial<Record<Lang, VoceLink[]>>
  pagineSito?: { voci?: Partial<Record<Lang, VoceLink[]>>; nuove?: PaginaNuova[] }
  menu?: Partial<Record<Lang, VoceMenu[]>>
  home?: { rubriche?: Partial<Record<Lang, string[]>>; blocchi?: Partial<BlocchiHome>; quantita?: Partial<QuantitaHome>; titoliBrevi?: boolean; aperturaMobile?: number }
  speciali?: Speciale[]
  pagine?: Record<string, { bannerTop?: boolean }>
  appuntamenti?: Appuntamento[]
}

const I = senzaTrattinoDeep(dati) as Impostazioni

const BLOCCHI_BASE: BlocchiHome = {
  heroEvidenza: true, sezioneVideo: true, boxEventi: true, newsletter: true,
}

/** Voci di menu visibili di una lingua, gia' in ordine. */
export function menuDi(lang: Lang): VoceMenu[] {
  const voci = I.menu?.[lang] ?? []
  return voci.filter(v => v.slug && v.visibile !== false)
}

/** Rubriche scelte per la home; vuoto = decide il sito (le piu' ricche di articoli). */
export function rubricheHome(lang: Lang): string[] {
  return (I.home?.rubriche?.[lang] ?? []).filter(Boolean)
}

// Valori con cui la home e' nata; limiti per non rompere l'impaginazione.
// Video (03.11.2026): uno della settimana e uno del mese, gli altri posti a zero = i due video di sempre.
export const QUANTITA_BASE: QuantitaHome = { regione: 4, ultime: 7, colonna: 5, videoSettimana: 1, videoMese: 1, video: 0, cinema: 3, rubrica: 4 }
const QUANTITA_MAX: QuantitaHome = { regione: 8, ultime: 15, colonna: 10, videoSettimana: 4, videoMese: 4, video: 4, cinema: 6, rubrica: 8 }

export function quantitaHome(): QuantitaHome {
  const q: Partial<QuantitaHome> = { ...(I.home?.quantita ?? {}) }
  // salvato prima del 03.11.2026: «video» era il totale della sezione
  if (q.videoSettimana == null && q.videoMese == null && q.video != null) q.video = Math.max(0, Number(q.video) - 2)
  const out = { ...QUANTITA_BASE }
  for (const k of Object.keys(QUANTITA_BASE) as (keyof QuantitaHome)[]) {
    const v = Number(q[k])
    if (Number.isFinite(v)) out[k] = Math.max(0, Math.min(QUANTITA_MAX[k], Math.round(v)))
  }
  return out
}

/** Titoli brevi nei posti stretti della prima pagina: acceso o spento nella Regia del sito
 *  (scheda Prima pagina). Se manca l'impostazione restano accesi. */
/** Box «Avvisami su articoli simili» in fondo all'articolo (03.11.2026): la scelta dell'articolo
 *  ('si' / 'no', editor del gestionale) vince; senza, la regola della Regia (home.avvisaSimili, assente = acceso). */
/** Riquadro verde della membership a metà articolo (Regia > interruttore, home.invitoMembro): assente = spento (Cirano, 09.12.2026). */
export function invitoMembro(): boolean {
  return (I.home as { invitoMembro?: boolean } | undefined)?.invitoMembro === true
}

export function avvisaSimili(a: { avvisa?: 'si' | 'no' }): boolean {
  if (a.avvisa === 'si') return true
  if (a.avvisa === 'no') return false
  return (I.home as { avvisaSimili?: boolean } | undefined)?.avvisaSimili !== false
}

export function titoliBrevi(): boolean {
  return I.home?.titoliBrevi !== false
}

/** Titolo da mostrare in un posto stretto: il breve se acceso e scritto, altrimenti quello intero. */
export function titoloStretto(a: { title: string; titolo_breve?: string }): string {
  return titoliBrevi() && a.titolo_breve ? a.titolo_breve : a.title
}

/** Proporzione (larghezza / altezza) della notizia d'apertura sul telefono, scelta nella Regia del sito
 *  o nell'editor (sito_impostazioni.home.aperturaMobile, 03.11.2026). Prima era 4:5 (0,8), troppo alta:
 *  senza impostazione e' quadrata. Stessi limiti del gestionale (src/lib/sito-impostazioni.ts). */
export const APERTURA_MOBILE_DEFAULT = 1
export function aperturaMobile(): number {
  const v = Number(I.home?.aperturaMobile)
  return Number.isFinite(v) && v > 0 ? Math.max(0.8, Math.min(4 / 3, v)) : APERTURA_MOBILE_DEFAULT
}

export function blocchiHome(): BlocchiHome {
  return { ...BLOCCHI_BASE, ...(I.home?.blocchi ?? {}) }
}

/** Speciali pubblicati, di tutte le lingue. */
export function tuttiSpeciali(): Speciale[] {
  return (I.speciali ?? []).filter(s => s.slug && s.tag && s.visibile !== false)
}

export function specialiDi(lang: Lang): Speciale[] {
  return tuttiSpeciali().filter(s => s.lang === lang)
}

/** Box delle pagine accesi o spenti dal gestionale (Regia del sito > Box pagine): classi da aggiungere al
 *  riquadro. Spento sul telefono = 'max-lg:hidden', spento sul computer = 'lg:hidden'. Senza scelte: visibile. */
export function classiBox(id: string): string {
  const b = (I as { boxPagine?: Record<string, { mobile?: boolean; desktop?: boolean }> }).boxPagine?.[id]
  if (!b) return ''
  return [b.mobile === false ? 'max-lg:hidden' : '', b.desktop === false ? 'lg:hidden' : ''].filter(Boolean).join(' ')
}

/** Tutti gli appuntamenti salvati nel gestionale (anche passati o nascosti: filtra lib/appuntamenti.ts). */
export function tuttiAppuntamenti(): Appuntamento[] {
  return Array.isArray(I.appuntamenti) ? I.appuntamenti : []
}

export function specialeBySlug(slug: string): Speciale | undefined {
  return tuttiSpeciali().find(s => s.slug === slug)
}

// Pagine con impostazioni proprie (gestionale, Menu & Home > Pagine): id -> percorso.
// Il banner TOP sopra la testata e' nascosto se la pagina ha bannerTop = false.
// Senza impostazione salvata, la pagina Eventi parte senza banner (13.10.2026).
// Home e calendario Eventi valgono per tutte le lingue (/, /de, /fr, /en; /eventi, /de/eventi...).
const PAGINE_PERCORSO: Record<string, string[]> = {
  home: ['/', '/de', '/fr', '/en'],
  eventi: ['/eventi', '/de/eventi', '/fr/eventi', '/en/eventi'],
}
const BANNER_TOP_BASE: Record<string, boolean> = { home: true, eventi: false }

export function bannerTopVisibile(pathname: string): boolean {
  if (paginaSenzaPubblicita(pathname)) return false
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  for (const [id, percorsi] of Object.entries(PAGINE_PERCORSO)) {
    if (!percorsi.includes(p)) continue
    return I.pagine?.[id]?.bannerTop ?? BANNER_TOP_BASE[id] ?? true
  }
  return true
}

// ── Regia del sito: scorciatoie, link del footer, pagine nuove (22.10.2026) ────────────────

/**
 * Applica all'elenco di serie le scelte della Regia: ordine, nomi, voci nascoste e voci nuove.
 * Nessuna scelta salvata = elenco di serie com'e'.
 */
export function personalizzaVoci<T extends { id: string; testo: string; href: string }>(
  base: T[], scelte: VoceLink[] | undefined, nuova: (v: VoceLink & { href: string; label: string }) => T,
  opzioni?: { nuoveDiSerie?: boolean },
): T[] {
  if (!Array.isArray(scelte) || !scelte.length) return base
  const out: T[] = []
  // voci di serie arrivate dopo l'ultimo salvataggio (es. una pagina nuova): in coda
  const scelteIds = new Set(scelte.map(v => v.id))
  let tutte: VoceLink[] = [...scelte, ...base.filter(b => b.id.startsWith('pagina:') && !scelteIds.has(b.id)).map(b => ({ id: b.id }))]
  // nuoveDiSerie (scorciatoie, 09.11.2026): una voce di serie aggiunta nel codice dopo l'ultimo salvataggio
  // entra subito dopo la voce di serie che la precede (o in testa se e' la prima)
  if (opzioni?.nuoveDiSerie) {
    base.forEach((b, i) => {
      if (scelteIds.has(b.id) || b.id.startsWith('pagina:')) return
      let pos = 0
      for (let k = i - 1; k >= 0; k--) {
        const j = tutte.findIndex(v => v.id === base[k].id)
        if (j >= 0) { pos = j + 1; break }
      }
      tutte = [...tutte.slice(0, pos), { id: b.id }, ...tutte.slice(pos)]
    })
  }
  for (const v of tutte) {
    if (v.visibile === false) continue
    const b = base.find(x => x.id === v.id)
    if (b) out.push(v.label?.trim() ? { ...b, testo: v.label.trim() } : b)
    else if (v.href && v.label?.trim()) out.push(nuova({ ...v, href: v.href, label: v.label.trim() }))
  }
  return out
}

export const scorciatoieScelte = (lang: Lang) => I.scorciatoie?.[lang]
export const vociPagineScelte = (lang: Lang) => I.pagineSito?.voci?.[lang]

/** Pagine create nella Regia e visibili. */
export function pagineNuove(): PaginaNuova[] {
  return (I.pagineSito?.nuove ?? []).filter(p => p && p.slug && p.visibile !== false && (p.titolo?.it || p.titolo?.de || p.titolo?.fr || p.titolo?.en))
}
export const paginaNuova = (slug: string) => pagineNuove().find(p => p.slug === slug)

/** Regia del sito > Dalla tua regione (27.10.2026): notizie italiane in evidenza per zona.
 *  'fissa' = sempre visibile nei primi posti; 'rotazione' = sempre fra quelle che girano.
 *  Dopo «fino» (data AAAA-MM-GG) la scelta non vale piu' (vale dalla ricostruzione successiva). */
export type EvidenzaRegione = { slug: string; modo: 'fissa' | 'rotazione'; fino?: string | null }
export function evidenzaRegione(zona: string): EvidenzaRegione[] {
  const v = (I as { regioneEvidenza?: Record<string, EvidenzaRegione[]> }).regioneEvidenza?.[zona]
  if (!Array.isArray(v)) return []
  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  return v.filter(x => x && typeof x.slug === 'string' && (x.modo === 'fissa' || x.modo === 'rotazione') && (!x.fino || x.fino >= oggi))
}
/** «Togli dalla fascia» (Cirano, 06.11.2026): slug italiani da non mostrare mai nella fascia di quella
 *  zona, nemmeno se il sito ce li metterebbe da solo (citta' nel titolo). Stesso elenco, modo 'esclusa'. */
export function esclusiRegione(zona: string): string[] {
  const v = (I as { regioneEvidenza?: Record<string, { slug?: unknown; modo?: unknown }[]> }).regioneEvidenza?.[zona]
  if (!Array.isArray(v)) return []
  return v.filter(x => x && typeof x.slug === 'string' && x.modo === 'esclusa').map(x => x.slug as string)
}

/** Regia del sito > Rubriche > A tutto schermo (03.11.2026): per rubrica (slug italiano) la notizia a
 *  tutta larghezza dopo le prime notizie. slug = articolo italiano; dopo «fino» (ISO) non vale piu'
 *  (dalla ricostruzione successiva, al piu' tardi quella notturna). */
/** Regia del sito > Eventi in prima pagina (Cirano, 06.11.2026): riquadro «Prossimi eventi» della home
 *  sul telefono. quanti = righe mostrate (0 = riquadro spento); scelti = id degli eventi (tabella events)
 *  fissati in quest'ordine; automatici = completa i posti liberi con i prossimi concerti e spettacoli
 *  comici in Svizzera, come prima. Senza impostazione: 2 righe automatiche. */
export type HomeEventi = { quanti: number; scelti: string[]; automatici: boolean }
export const HOME_EVENTI_MAX = 6
export function homeEventi(): HomeEventi {
  const v = (I as { homeEventi?: Partial<HomeEventi> }).homeEventi ?? {}
  const q = Number(v.quanti)
  return {
    quanti: Number.isFinite(q) ? Math.max(0, Math.min(HOME_EVENTI_MAX, Math.round(q))) : 2,
    scelti: Array.isArray(v.scelti) ? v.scelti.filter(x => typeof x === 'string' && x) : [],
    automatici: v.automatici !== false,
  }
}

// tx, ty: posizione del titolo sulla foto, in % della scheda (spostato col mouse nella Regia, 06.11.2026)
export type SchermoRubrica = { slug: string; fino?: string | null; tx?: number | null; ty?: number | null }
export function schermoRubrica(rubricaIt: string): SchermoRubrica | null {
  const v = (I as { rubricaSchermo?: Record<string, SchermoRubrica> }).rubricaSchermo?.[rubricaIt]
  if (!v || typeof v.slug !== 'string' || !v.slug) return null
  if (v.fino && Date.parse(v.fino) <= Date.now()) return null
  return v
}
