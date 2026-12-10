import fs from 'fs'
import path from 'path'
import { CAT_LANG, NAV_DI_PARTENZA, rubricheSorelle, youtubeEmbed, type Lang } from './i18n'

// Nome della rubrica come nel menu: dal gestionale arriva "Wellness (Italian)" e il sito, togliendo
// la parte tra parentesi, mostrava solo "Wellness" invece di "Wellness & Salute" (Cirano, 30.10.2026).
const NOME_RUBRICA: Record<string, string> = Object.fromEntries(
  Object.values(NAV_DI_PARTENZA).flat().map(v => [v.slug, v.label]))
import { type Zona, isZona, zoneDaArticolo, zoneCitate, parlaDiItalia } from './regioni'
import { articoloScaduto } from './scadenze'
import type { Focus } from './foto-focus'
import { tagArtistaCitta, parlaDi } from './tag-artista'
import { tagComposto, quasiUguali, RUMORE, type TagAlias } from './tag-norm'
import { SOGLIA_TAG_INDEX } from './tag'
import { senzaTrattinoDeep } from './senza-trattino.mjs'
import { riscriviLinkBase44 } from './link-base44'
import { senzaCongiunzioniEvidenziate } from './congiunzioni-evidenziate'

// Re-esporta le costanti/helper puri (Lang, fmtData, LEGGI, DI, NAV, UI, ...)
// così i Server Component possono continuare a importare da '@/lib/content'.
export * from './i18n'

export type Articolo = {
  id: string
  slug: string
  lang: Lang
  title: string
  /** posti dove usare la foto hero al posto della copertina (gestionale, foto_meta.<posto>.foto) */
  foto_posto?: Partial<Record<'articolo_m' | 'apertura' | 'apertura_m' | 'card' | 'rubrica' | 'tag' | 'mini' | 'riga' | 'correlati' | 'continua' | 'regione' | 'rubrica_ap' | 'un16' | 'un1' | 'evidenza' | 'rubrica_ev', string>>
  /** volti delle foto scelte per un formato che non sono ne' hero ne' copertina (indirizzo -> focus) */
  foto_posto_focus?: Record<string, Focus>
  /** titolo breve per i posti stretti della prima pagina (gestionale, foto_meta.titolo_breve) */
  titolo_breve?: string
  /** «In breve»: chi, cosa, dove, quando in una o due frasi (gestionale, foto_meta.in_breve) */
  in_breve?: string
  subtitle: string | null
  body: string | null
  date: string | null
  category_slug: string | null
  category_name: string | null
  author: string | null
  thumb: string | null
  image: string | null
  video: string | null      // URL embeddabile (youtube.com/embed/<id>) normalizzato al load
  /** fotogramma scelto nel gestionale per un nostro video (file su media.tuttoitalia.ch) */
  video_poster?: string | null
  /** fotogramma nella card «Video della settimana»: object-position verticale 0-100 (06.11.2026) */
  video_pos_y?: number | null
  video_dove?: 'alto' | 'testo' | 'apertura' | 'nessuno' // dove esce il video (lib/video-posto.ts)
  video_forma?: 'verticale' | 'orizzontale' | 'quadrato' | null // video di Facebook (lib/video-facebook.ts)
  video_credito?: string | null // riga sotto il video di Facebook
  gallery: string[]
  /** fotografi della galleria (slug di content/fotografi.json), scelti o riconosciuti nel gestionale */
  fotografi?: string[]
  featured: boolean
  featured_mobile: boolean
  /** Posizione fissata a mano fra le "News in evidenza": 1 = grande in cima,
   *  2 e 3 = hero a tutto schermo. null = automatico (per data). Pilotabile dal gestionale. */
  evidenza_pos: number | null
  /** Ordine manuale in prima pagina (digest home): numero piccolo = più in alto.
   *  null = automatico per data (dopo quelli fissati). Impostato dal pannello «Anteprima Home». */
  home_pos: number | null
  /** Piu' posti insieme in prima pagina (editor, 09.11.2026): tutti i posti di evidenza (1..3) e della home (2..). */
  ev_multi?: number[] | null
  home_multi?: number[] | null
  /** Posto fissato nella rubrica (1..10, Regia del sito o editor; colonna rubrica_pos del gestionale); null = per data. */
  rubrica_posto?: number | null
  cinema_cover: string | null
  /** Dimensione della foto in cima: 'piena' (a tutta pagina/full-bleed, default),
   *  'alta' | 'media' | 'bassa' (a tutta larghezza, altezze decrescenti) oppure
   *  'contenuta' (nella larghezza del contenuto, come www). Override per-articolo
   *  in content/foto-layout.json; il toggle nel gestionale scriverà questo valore. */
  foto_size: string
  /** Scelto per la sezione «Video della settimana» della home (gestionale). */
  video_settimana?: boolean
  /** Galleria: 'mosaico' | 'carosello' (assente = griglia), components/Galleria.tsx */
  galleria_vista?: 'griglia' | 'mosaico' | 'carosello'
  /** pagina /foto: la galleria esce anche con meno di 10 foto (spunta nel gestionale, 02.11.2026) */
  galleria_sempre?: boolean
  /** pagina /foto: la galleria non esce mai (spunta nel gestionale, 03.11.2026); nell'articolo le foto restano */
  galleria_nascosta?: boolean
  /** box «Avvisami su articoli simili»: 'si' / 'no' dall'editor, assente = regola della Regia */
  avvisa?: 'si' | 'no'
  /** Regia > Video: 'settimana' | 'mese' | 'evidenza' (etichetta sulla card in home). */
  video_tipo?: 'settimana' | 'mese' | 'evidenza' | null
  /** Altezza hero scelta nel gestionale: px (schermo largo, su mobile in proporzione) o 'auto'. Vince su foto_size. */
  foto_altezza?: number | 'auto' | null
  /** Parte della foto da tenere quando la hero la taglia: 0 = alto, 50 = centro, 100 = basso. */
  foto_pos_y?: number | null
  /** Foto grande ingrandita nel gestionale (1-3) e parte orizzontale da tenere (0 = sinistra). */
  foto_zoom?: number | null
  foto_pos_x?: number | null
  /** Copertina come articolo principale in prima pagina: formato e taglio scelti nel gestionale. */
  thumb_formato?: 'quadrata' | 'verticale' | 'orizzontale' | 'intera' | null
  thumb_pos_x?: number | null
  thumb_pos_y?: number | null
  /** Parte della foto da tenere nella pagina rubrica e nelle pagine tag, scelta nel gestionale
   *  («Foto articolo in rubrica» / «in tags»): object-position CSS, null = centrata. */
  rubrica_pos?: string | null
  tag_pos?: string | null
  /** Punto focale scelto nel gestionale per le card della prima pagina (0-100, sulla foto
   *  grande): «Foto nelle card della prima pagina». Assente = automatico (volti). */
  card_focus?: { x: number; y: number } | null
  /** Foto alzata nella card verticale (0-40 % dell'altezza), sotto il bordo specchiato e sfocato */
  card_alza?: number | null
  /** foto della card grande di «Articoli correlati»: alzata (+) o abbassata (-), -40..40 % */
  card_alza_rel?: number | null
  /** posizione scelta a mano (0-100) per la miniatura 1:1 e la riga notizie 4:3: con object-fit cover
   *  si muove solo il lato tagliato, quindi vale come «x% y%» con lo stesso numero */
  card_pos_mini?: number | null
  card_pos_riga?: number | null
  /** punto scelto per ogni posto nella finestra «Foto e video» del gestionale (object-position, 02.11.2026): lib/foto-card.ts posManuale */
  foto_posti?: Partial<Record<'articolo_m' | 'apertura' | 'apertura_m' | 'regione' | 'regione_m' | 'riga' | 'mini' | 'card' | 'continua' | 'un16' | 'un1' | 'rubrica_ap' | 'evidenza' | 'evidenza_l' | 'rubrica_ev' | 'rubrica_ev_m', string>> & { [k: `evidenza_${number}`]: string | undefined }
  /** notizia d'apertura sul telefono ingrandita nel gestionale (1-3, 03.11.2026): components/HomeLocale.tsx */
  apertura_zoom_m?: number | null
  /** ingrandimento scelto per ogni posto nella finestra «Foto e video» (1-3, 05.11.2026): lib/foto-card.ts zoomPosto */
  /** foto alzata (0-40 % dell'altezza), sotto il bordo specchiato e sfocato: per ora solo articolo_m (09.11.2026) */
  alza_posti?: Partial<Record<'articolo_m' | 'apertura_m', number>>
  /** altezza in px della scheda «In evidenza» nella rubrica, computer e telefono (foto_meta.altezza_posti, 11.11.2026) */
  altezza_posti?: Partial<Record<'rubrica_ev' | 'rubrica_ev_m', number>>
  zoom_posti?: Partial<Record<'articolo_m' | 'apertura' | 'regione' | 'riga' | 'mini' | 'card' | 'continua' | 'un16' | 'un1' | 'rubrica_ap' | 'rubrica' | 'tag' | 'evidenza' | 'rubrica_ev' | 'rubrica_ev_m', number>>
  /** apertura della prima pagina 150 px piu' alta da tablet in su (foto_meta.apertura_alta, 05.11.2026) */
  apertura_alta?: boolean | number
  /** Punto focale (volti) della foto grande e della copertina: scripts/foto-focus.mjs */
  focus_image?: Focus | null
  focus_thumb?: Focus | null
  tags?: { name: string; slug: string }[]
  /** Macrozona svizzera: 'italiana' | 'francese' | 'tedesca', oppure null = nazionale.
   *  Esplicita dal gestionale, o dedotta dalla citta nel titolo/tag. */
  regione: Zona | null
  /** Tutte le edizioni regionali dell'articolo (es. "a Lugano e Zurigo" = italiana + tedesca). */
  zone: Zona[]
  /** Zone citate in tutto l'articolo, testo compreso (lib/regioni.ts zoneCitate): per la fascia «Dalla tua regione». */
  zone_citate?: Zona[]
  /** Zona scelta nel gestionale (campo «Zona (edizione regionale)»), anche ereditata dalla versione italiana. */
  zona_esplicita?: boolean
  /** Annunciava un appuntamento ormai passato (evento, scadenza): fuori dalla prima pagina. */
  scaduto: boolean
  /** «Rilevante fino al» scelto nel gestionale (YYYY-MM-DD): vince sulla lettura automatica. */
  rilevante_fino?: string
  /** Portata (edizione estero tuttoitalia.de): 'estero' | 'ch' | null (automatico). */
  portata: string | null
  /** Box a sinistra sotto «Salva articolo»: evento con prevendita o prodotto con «Acquista» (gestionale). */
  box_cta?: BoxCtaDati | null
  /** Titolo SEO scelto nel gestionale (web_articoli.seo_title): se c'è, diventa <title>, og:title e twitter:title.
   *  Fallback: il titolo dell'articolo. L'h1 visibile resta sempre il titolo. */
  seo_title?: string | null
  /** Descrizione SEO (web_articoli.seo_description): se c'è, diventa la meta description. Fallback: il sottotitolo. */
  seo_description?: string | null
}

/** Dati del box (web_articoli.box_cta). Per un evento collegato (evento_id) data, luogo e
 *  link prevendita arrivano dal calendario eventi; i campi qui sono la copia/override.
 *  tipo 'nessuno' = nessun box, nemmeno quello automatico (scelto nel gestionale). */
export type BoxCtaDati = {
  tipo: 'evento' | 'prodotto' | 'nessuno'
  evento_id?: string | null
  eventi_ids?: string[] | null  // piu' date collegate nel gestionale (il primo e' anche evento_id)
  titolo?: string | null
  data?: string | null      // YYYY-MM-DD
  ora?: string | null       // HH:MM
  luogo?: string | null
  prezzo?: string | null
  testo?: string | null
  url?: string | null
  bottone?: string | null   // testo del bottone, se diverso da «Prevendita» / «Acquista»
  fino_al?: string | null   // YYYY-MM-DD: dopo questo giorno il box non si mostra (prodotto/offerta a tempo)
}

// Edizione del build. '' = tuttoitalia.ch (completa); 'de' = tuttoitalia.de (estero).
// Impostata a build time con NEXT_PUBLIC_EDITION nel workflow del sito .de.
export const EDITION = (process.env.NEXT_PUBLIC_EDITION || '').toLowerCase()
export const IS_ESTERO = EDITION === 'de'

// Una notizia interessa gli italiani FUORI dalla Svizzera (edizione .de)?
// `portata` è l'override manuale; vuoto = automatico (esclude gli articoli legati a una
// zona svizzera e le rubriche solo-CH). Stessa logica del gestionale (src/lib/regioni.ts).
const CAT_SOLO_CH = /politic|votazion|abstimmung|elezion|cronaca|svizzer|schweiz|suisse/i
export function interessaEstero(a: { portata?: string | null; regione?: string | null; category_slug?: string | null; category_name?: string | null }): boolean {
  if (a.portata === 'estero') return true
  if (a.portata === 'ch') return false
  if (a.regione) return false
  return !CAT_SOLO_CH.test(`${a.category_slug || ''} ${a.category_name || ''}`)
}

export type Categoria = { id: string; name: string; slug: string; lang: Lang }
export type Tag = { slug: string; name: string; count: number }
export type AutoreProfilo = {
  slug: string
  nome: string
  position: string
  picture: string | null
  email: string | null
  linkedin: string | null
  twitter: string | null
  bio: Partial<Record<Lang, string>>
}

const DIR = path.join(process.cwd(), 'content')
function read<T>(f: string): T {
  // rete di sicurezza: il trattino lungo non deve mai arrivare nelle pagine
  return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf-8'))) as T
}

let _art: Articolo[] | null = null
let _cat: Categoria[] | null = null
let _tag: Tag[] | null = null

// Tag gemelli uniti (09.10.2026): content/tag-alias.json, scritto dal sync dalla tabella
// web_tag_alias del gestionale. La variante (es. volkshaus-zuerich) non ha piu' una pagina:
// i suoi articoli passano al tag canonico (volkshaus-in-zurich) e il vecchio URL fa 301
// (scripts/genera-redirect.mjs). Si applica qui, alla lettura, cosi' vale anche per i tag
// d'archivio (Webflow) che nel gestionale non ci sono. Il file puo' mancare.
let _alias: Map<string, TagAlias> | null = null
export function aliasTag(): Map<string, TagAlias> {
  if (!_alias) {
    let l: TagAlias[] = []
    try { l = read<TagAlias[]>('tag-alias.json') } catch { l = [] }
    _alias = new Map(l.filter(a => a?.alias_slug && a.canonico_slug && a.alias_slug !== a.canonico_slug).map(a => [a.alias_slug, a]))
  }
  return _alias
}
function rimappaTag(tags: { name: string; slug: string }[] | undefined): { name: string; slug: string }[] {
  const alias = aliasTag()
  const visti = new Set<string>()
  const out: { name: string; slug: string }[] = []
  for (const t of tags || []) {
    if (!t?.slug) continue
    const a = alias.get(t.slug)
    const x = a ? { name: a.canonico_nome, slug: a.canonico_slug } : t
    if (visti.has(x.slug)) continue // variante + canonico sullo stesso articolo: uno solo
    visti.add(x.slug); out.push(x)
  }
  return out
}

// Scelta per-articolo del layout della foto in cima. La mappa {slug: "contenuta"}
// marca gli articoli che NON vogliamo a tutta pagina (default = full-bleed).
// Il file può non esistere: in quel caso vale il default per tutti.
let _fotoLayout: Record<string, string> | null = null
function fotoLayout(): Record<string, string> {
  if (!_fotoLayout) {
    try { _fotoLayout = read<Record<string, string>>('foto-layout.json') } catch { _fotoLayout = {} }
  }
  return _fotoLayout
}

export function tuttiArticoli(): Articolo[] {
  if (!_art) {
    const fl = fotoLayout()
    const grezzi = read<Articolo[]>('articoli.json')
    // Zona scelta sulla versione italiana: vale anche per le traduzioni (Cirano, 27.10.2026)
    const zonaIt = new Map<string, Zona>()
    for (const a of grezzi) { const z = (a as { regione?: unknown }).regione; if (isZona(z)) zonaIt.set(a.slug, z) }
    _art = grezzi
      .filter(a => a.body && a.title)
      .map(a => {
        const own = (a.lang as string) || ''
        const catLang = a.category_slug ? CAT_LANG[a.category_slug] : undefined
        // Lingua: fidati del `lang` dell'articolo. Ricadi sullo slug della rubrica SOLO
        // quando il lang manca, oppure è 'it' ma lo slug è di un'altra lingua (caso storico:
        // le traduzioni di "politica" arrivavano tutte marcate 'it'). Senza questo, una
        // versione tradotta che ha ereditato lo slug ITALIANO della rubrica (es. 'gastronomia')
        // verrebbe forzata a italiano e finirebbe sulla home IT.
        const lang: Lang = (!own || (own === 'it' && !!catLang && catLang !== 'it'))
          ? ((catLang || own || 'it') as Lang) : (own as Lang)
        // Slug rubrica localizzato: se lo slug appartiene a un'altra lingua rispetto
        // all'articolo (traduzione che ha tenuto lo slug italiano), rimappalo allo slug
        // della SUA lingua, così l'articolo compare nella sezione giusta.
        let category_slug = a.category_slug
        if (category_slug && CAT_LANG[category_slug] && CAT_LANG[category_slug] !== lang) {
          const sorelle = rubricheSorelle(category_slug)
          if (sorelle && sorelle[lang]) category_slug = sorelle[lang]
        }
        // Posizioni scelte nel gestionale (Regia del sito / editor), con scadenza: dopo
        // posizione_fino (home) o rubrica_fino (rubrica) l'articolo torna nell'ordine per data.
        // Vale dalla prima ricostruzione dopo la scadenza (al piu' tardi quella notturna).
        const adesso = Date.now()
        const valida = (fino: unknown) => typeof fino !== 'string' || !fino || !(Date.parse(fino) <= adesso)
        const homeValida = valida((a as { posizione_fino?: unknown }).posizione_fino)
        const pos = homeValida ? Number((a as { evidenza_pos?: unknown }).evidenza_pos) : NaN
        const hp = homeValida ? Number((a as { home_pos?: unknown }).home_pos) : NaN
        const rp = valida((a as { rubrica_fino?: unknown }).rubrica_fino) ? Number((a as { rubrica_posto?: unknown }).rubrica_posto) : NaN
        // Zona: esplicita dal gestionale, altrimenti dedotta dalla citta nel titolo/tag/sottotitolo
        // (cosi anche gli articoli gia pubblicati, non taggati, popolano l'edizione regionale).
        const propria = (a as { regione?: unknown }).regione
        const itSlug = isZona(propria) ? null : traduzioniDi(a.slug)?.it
        const rawReg = isZona(propria) ? propria : itSlug ? zonaIt.get(itSlug) : undefined
        const zone: Zona[] = isZona(rawReg) ? [rawReg]
          : zoneDaArticolo(a.title, a.subtitle)
        const regione: Zona | null = zone[0] ?? null
        const zone_citate = Array.from(new Set([...zone, ...zoneCitate(a.title, a.subtitle, a.body)]))
        const rawPortata = (a as { portata?: unknown }).portata
        const portata = (typeof rawPortata === 'string' && rawPortata.trim()) ? rawPortata.trim() : null
        return { ...a, category_name: (category_slug && NOME_RUBRICA[category_slug]) || a.category_name, zona_esplicita: isZona(rawReg), zone_citate, body: a.body ? senzaCongiunzioniEvidenziate(riscriviLinkBase44(a.body)) : a.body, tags: rimappaTag(a.tags), lang, category_slug, regione, zone, scaduto: articoloScaduto({ title: a.title, subtitle: a.subtitle, body: a.body, date: a.date || "", category_slug, rilevante_fino: (a as { rilevante_fino?: string }).rilevante_fino }), portata, video: youtubeEmbed(a.video), foto_size: fl[a.slug] || 'piena', evidenza_pos: Number.isFinite(pos) && pos > 0 ? pos : null, home_pos: Number.isFinite(hp) && hp > 0 ? hp : null, ...postiMulti((a as { posti_home?: { ev?: number[]; home?: number[] } }).posti_home, homeValida ? pos : NaN, homeValida ? hp : NaN), rubrica_posto: Number.isFinite(rp) && rp >= 1 && rp <= 10 ? rp : null }
      })
      // Più recenti prima (data ISO decrescente): così home, rubriche, evidenza e
      // correlati mostrano sempre gli articoli nuovi in cima, a prescindere
      // dall'ordine nel file (gli articoli aggiunti dal sync vanno in coda al file).
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    // Edizione estero (.de): tiene solo le notizie che interessano fuori dalla Svizzera.
    // Sul .ch (EDITION vuoto) non filtra nulla.
    if (IS_ESTERO) _art = _art.filter(a => interessaEstero(a))
  }
  return _art
}
export function tutteCategorie(): Categoria[] {
  if (!_cat) {
    _cat = read<Categoria[]>('categorie.json').map(c => {
      const l = CAT_LANG[c.slug]
      const nome = NOME_RUBRICA[c.slug] || c.name
      return l && l !== c.lang ? { ...c, name: nome, lang: l } : { ...c, name: nome }
    })
  }
  return _cat
}

export function articoliByLang(lang: Lang): Articolo[] {
  return tuttiArticoli().filter(a => a.lang === lang)
}
// Articoli di una macrozona per lingua (per la fascia «Dalla tua regione»), piu' recenti prima.
export function articoliPerZona(lang: Lang, zona: Zona, n = 6, giorni = 120): Articolo[] {
  // Di norma solo notizie regionali RECENTI (ultimi ~4 mesi): un articolo su un evento di mesi fa
  // non deve occupare la fascia in prima pagina, anche se resta online in rubrica/ricerca.
  const limite = Date.now() - giorni * 86400000
  return articoliByLang(lang)
    .filter(a => a.zone.includes(zona) && !a.scaduto && !!a.date && new Date(a.date).getTime() >= limite)
    .slice(0, n)
}
// Notizie che CITANO la zona nel testo senza averla nel titolo (Cirano, 11.11.2026): vengono subito dopo
// quelle di articoliPerZona, prima delle notizie generali di riempimento.
export function articoliCitanoZona(lang: Lang, zona: Zona, n = 60, giorni = 120): Articolo[] {
  const limite = Date.now() - giorni * 86400000
  return articoliByLang(lang)
    .filter(a => !a.zone.includes(zona) && !!a.zone_citate?.includes(zona) && !a.scaduto && !!a.date && new Date(a.date).getTime() >= limite)
    .slice(0, n)
}
// Notizie che parlano DELL'Italia (luoghi, politica, cultura) per chi visita il sito
// dall'Italia: stessa finestra temporale della fascia regionale. Vedi parlaDiItalia.
export function articoliItalia(lang: Lang, n = 6, giorni = 120): Articolo[] {
  const limite = Date.now() - giorni * 86400000
  return articoliByLang(lang)
    .filter(a => !a.scaduto && !!a.date && new Date(a.date).getTime() >= limite && parlaDiItalia(a.title, a.subtitle, a.zone))
    .slice(0, n)
}
// Notizie della PRIMA PAGINA, per data. I posti fissati nella Regia del sito (home_pos =
// numero del posto, 2..) li sistema components/HomeLocale.tsx con disponiPosti().
export function articoliHome(lang: Lang): Articolo[] {
  // Mai in prima pagina un annuncio di un appuntamento gia' passato (vedi lib/scadenze.ts),
  // nemmeno se fissato a mano: resta online, raggiungibile da rubriche e ricerca.
  return articoliByLang(lang).filter(a => !a.scaduto)
}

/**
 * Mette ogni articolo fissato al suo posto esatto (posto(a) = indice 0-based, null = libero) e
 * riempie i posti rimasti con gli altri, nell'ordine dato (per data). Due articoli sullo stesso
 * posto: vince il piu' recente, l'altro torna tra i liberi.
 */
// Piu' posti insieme (09.11.2026): l'elenco vale solo se il primo posto coincide con evidenza_pos/home_pos
// (se la Regia ha poi spostato la notizia, l'elenco vecchio si ignora) e se la posizione non e' scaduta.
function postiMulti(ph: { ev?: number[]; home?: number[] } | undefined, pos: number, hp: number): { ev_multi?: number[]; home_multi?: number[] } {
  if (!ph) return {}
  const ok = (l: number[] | undefined, primo: number) => Array.isArray(l) && l.length > 0 && Number.isFinite(primo) && Math.min(...l) === primo ? l : null
  const ev = ok(ph.ev, pos), home = ok(ph.home, hp)
  return { ...(ev ? { ev_multi: ev } : {}), ...(home ? { home_multi: home } : {}) }
}

// cedeAiNuovi (prima pagina, Cirano 11.11.2026): una notizia pubblicata DOPO quella fissata le passa davanti.
// Il posto fissato scende di uno per ogni notizia libera piu' recente, cosi' l'ordine resta quello di
// pubblicazione e una nuova notizia non resta mai sotto quelle fissate nei giorni prima.
export function disponiPosti(lista: Articolo[], posto: (a: Articolo) => number | null, n = lista.length, cedeAiNuovi = false): Articolo[] {
  const out: (Articolo | null)[] = new Array(Math.min(n, lista.length)).fill(null)
  const fissati = new Set<string>()
  const ms = (a: Articolo) => Date.parse(a.date || '') || 0
  const libereMs = cedeAiNuovi ? lista.filter(a => posto(a) == null).map(ms) : []
  for (const a of lista) {
    const p0 = posto(a)
    const p = p0 == null || !cedeAiNuovi ? p0 : p0 + libereMs.filter(t => t > ms(a)).length
    if (p == null || p < 0 || p >= out.length || out[p]) continue
    out[p] = a; fissati.add(a.slug)
  }
  const liberi = lista.filter(a => !fissati.has(a.slug))
  let k = 0
  for (let i = 0; i < out.length; i++) if (!out[i]) out[i] = liberi[k++] || null
  return [...(out.filter(Boolean) as Articolo[]), ...liberi.slice(k)]
}
export function articoloBySlug(slug: string): Articolo | undefined {
  return tuttiArticoli().find(a => a.slug === slug)
}
export function articoliByCategoria(catSlug: string): Articolo[] {
  return tuttiArticoli().filter(a => a.category_slug === catSlug)
}

// ─── Traduzioni fra versioni dello stesso articolo ────────────────────────────
// content/traduzioni.json (generato da scripts/build-traduzioni.mjs) mappa lo slug
// di un articolo agli slug delle sue versioni nelle altre lingue. Serve al
// selettore lingua dell'header per portare, da un articolo, allo STESSO articolo
// nella lingua scelta invece che alla home. Il file può mancare: fallback vuoto.
let _trad: Record<string, Partial<Record<Lang, string>>> | null = null
export function traduzioniDi(slug: string): Partial<Record<Lang, string>> | null {
  if (!_trad) { try { _trad = read<Record<string, Partial<Record<Lang, string>>>>('traduzioni.json') } catch { _trad = {} } }
  return _trad[slug] || null
}
export function categoriaBySlug(slug: string): Categoria | undefined {
  return tutteCategorie().find(c => c.slug === slug)
}

// ─── Tag ────────────────────────────────────────────────────────────────────
// Solo i tag con abbastanza articoli hanno una pagina (vedi SOGLIA_TAG nella
// normalize). tags.json può non esistere finché il contenuto non è rigenerato.
export function tutteTag(): Tag[] {
  if (!_tag) {
    let base: Tag[] = []
    try { base = read<Tag[]>('tags.json') } catch { base = [] }
    // Le varianti unite (alias) non hanno piu' una pagina: rimandano al canonico con 301.
    const alias = aliasTag()
    base = base.filter(t => !alias.has(t.slug))
    // + i tag "artista + citta'" (lib/tag-artista.ts) che non esistono gia': anche loro
    // hanno una pagina, con tutti gli articoli su quell'artista.
    const esistenti = new Set(base.map(t => t.slug))
    const nuovi: Tag[] = []
    // + ogni tag usato in almeno un articolo (prima avevano una pagina solo i ~1.600 di
    // tags.json: gli altri ~3.000 rispondevano 410 e restavano 404 in Search Console).
    const daArticoli = new Map<string, Tag>()
    for (const a of tuttiArticoli()) for (const t of a.tags || []) {
      if (!t?.slug || esistenti.has(t.slug)) continue
      const x = daArticoli.get(t.slug)
      if (x) x.count++; else daArticoli.set(t.slug, { slug: t.slug, name: t.name, count: 1 })
    }
    for (const t of daArticoli.values()) { nuovi.push(t); esistenti.add(t.slug) }
    for (const [slug, info] of registroArtistaCitta()) {
      if (!esistenti.has(slug) && !alias.has(slug)) nuovi.push({ slug, name: info.name, count: articoliByTag(slug).length })
    }
    _tag = [...base, ...nuovi]
  }
  return _tag
}
let _tagPerSlug: Map<string, Tag> | null = null
export function tagBySlug(slug: string): Tag | undefined {
  if (!_tagPerSlug) { _tagPerSlug = new Map(); for (const t of tutteTag()) if (!_tagPerSlug.has(t.slug)) _tagPerSlug.set(t.slug, t) }
  return _tagPerSlug.get(slug)
}

// slug -> { nome, soggetto, lingua } dei tag "artista + citta'" di tutti gli articoli.
let _regAC: Map<string, { name: string; soggetto: string; lang: Lang }> | null = null
export function registroArtistaCitta() {
  if (!_regAC) {
    _regAC = new Map()
    for (const a of tuttiArticoli()) {
      for (const t of tagArtistaCitta(a)) if (!_regAC.has(t.slug)) _regAC.set(t.slug, { name: t.name, soggetto: t.soggetto, lang: t.lang as Lang })
    }
  }
  return _regAC
}
/** Lingua fissa di una pagina tag "artista + citta'" (le altre la deducono dagli articoli). */
export function linguaTag(slug: string): Lang | undefined {
  return registroArtistaCitta().get(slug)?.lang
}

export function articoliByTag(slug: string): Articolo[] {
  const ac = registroArtistaCitta().get(slug)
  // Tag "artista + citta'": TUTTI gli articoli su quell'artista in quella lingua,
  // pubblicati negli anni (non solo quelli con esattamente quel tag).
  if (ac) return tuttiArticoli().filter(a => a.lang === ac.lang && ((a.tags || []).some(t => t.slug === slug) || parlaDi(a, ac.soggetto)))
  return tuttiArticoli().filter(a => (a.tags || []).some(t => t.slug === slug))
}
// Slug dei tag che hanno una pagina propria (per decidere quali pillole linkare).
export function tagConPagina(): Set<string> {
  return new Set(tutteTag().map(t => t.slug))
}

const _nTag = new Map<string, number>()
function quantiArticoli(slug: string): number {
  let n = _nTag.get(slug)
  if (n === undefined) { n = articoliByTag(slug).length; _nTag.set(slug, n) }
  return n
}
/**
 * La pagina tag va a Google? UNICA regola per <meta robots>, sitemap e gestionale
 * (app/tag-elenco.json): almeno SOGLIA_TAG_INDEX articoli e non un'etichetta composta
 * ("Biglietti X", "concerti italiani Basilea, Zurigo"), che e' keyword stuffing.
 * Le altre pagine restano online come noindex,follow e fuori dalla sitemap.
 */
export function tagIndicizzabile(t: { slug: string; name: string }): boolean {
  return quantiArticoli(t.slug) >= SOGLIA_TAG_INDEX && !tagComposto(t.name)
}

// Titolo e introduzione scritti dalla redazione per una pagina tag (gestionale, pagina
// Tag; il sync li scrive in content/tag-info.json). Facoltativi: senza, la pagina usa
// l'introduzione costruita dai dati (app/tags/[slug]).
export type TagInfo = { titolo?: string | null; intro?: string | null }
let _tagInfo: Record<string, TagInfo> | null = null
export function tagInfo(slug: string): TagInfo | null {
  if (!_tagInfo) { try { _tagInfo = read<Record<string, TagInfo>>('tag-info.json') } catch { _tagInfo = {} } }
  return _tagInfo[slug] || null
}

/**
 * Argomenti collegati a una pagina tag: i tag che compaiono piu' spesso negli stessi
 * articoli, nella stessa lingua, solo se hanno a loro volta una pagina indicizzabile.
 * Niente gemelli del tag stesso ne' etichette generiche: link utili, non rumore.
 */
export function tagCollegati(slug: string, arts: Articolo[], n = 6): Tag[] {
  const proprio = tagBySlug(slug)
  const conta = new Map<string, { t: { slug: string; name: string }; k: number }>()
  for (const a of arts) for (const t of a.tags || []) {
    if (t.slug === slug) continue
    const x = conta.get(t.slug)
    if (x) x.k++; else conta.set(t.slug, { t, k: 1 })
  }
  const scelti: Tag[] = []
  for (const { t } of [...conta.values()].sort((a, b) => b.k - a.k || quantiArticoli(b.t.slug) - quantiArticoli(a.t.slug))) {
    if (scelti.length >= n) break
    if (RUMORE.test(t.name) || !tagIndicizzabile(t)) continue
    if (proprio && quasiUguali(proprio.name, t.name)) continue
    if (scelti.some(s => quasiUguali(s.name, t.name))) continue
    const pag = tagBySlug(t.slug)
    if (pag) scelti.push(pag)
  }
  return scelti
}

// ─── Autori (pagine /team/<slug>) ────────────────────────────────────────────
let _aut: AutoreProfilo[] | null = null
export function autoriProfili(): AutoreProfilo[] {
  if (!_aut) {
    try { _aut = read<AutoreProfilo[]>('autori-profili.json') } catch { _aut = [] }
    // Autori aggiunti dal gestionale (Profili pubblici > Nuovo autore): solo nome, niente foto
    // ne' bio. La pagina /team nasce solo quando firmano almeno un articolo: senza articoli
    // sarebbe una pagina vuota (31.10.2026).
    let extra: Record<string, { nome?: string | null }> = {}
    try { extra = read<typeof extra>('collaboratori-visibilita.json') } catch {}
    const presenti = new Set(_aut.map(a => a.slug))
    for (const [slug, v] of Object.entries(extra)) {
      if (presenti.has(slug) || !v?.nome || !articoliByAutore(slug).length) continue
      _aut.push({ slug, nome: v.nome, position: '', picture: null, email: null, linkedin: null, twitter: null, bio: {} })
    }
  }
  return _aut
}
export function autoreBySlug(slug: string): AutoreProfilo | undefined {
  return autoriProfili().find(a => a.slug === slug)
}
// Slug pulito dall'"author" di un articolo: "Cirano Tondi (ITA)" -> "cirano-tondi"
export function autoreSlug(author: string | null | undefined): string | null {
  if (!author) return null
  const clean = author.replace(/\s*\([^)]*\)\s*$/, '')
  const s = clean.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return s || null
}
export function articoliByAutore(slug: string, lang?: Lang): Articolo[] {
  return tuttiArticoli().filter(a => autoreSlug(a.author) === slug && (!lang || a.lang === lang))
}

export function articoliRecenti(lang: Lang, n = 12): Articolo[] {
  return articoliByLang(lang).slice(0, n)
}
export function inEvidenza(lang: Lang): Articolo | undefined {
  const l = articoliByLang(lang)
  return l.find(a => a.featured) ?? l[0]
}
// Solo notizie con una foto: nella colonna dei correlati una notizia senza foto lasciava
// un riquadro scuro vuoto (Cirano, 20.10.2026).
// Niente notizie scadute («Rilevante fino al» passato o appuntamento gia' passato): restano
// nella rubrica e alla loro pagina, ma non si propongono piu' come correlati (Cirano, 06.11.2026).
export function correlati(a: Articolo, n = 4): Articolo[] {
  return tuttiArticoli()
    .filter(x => x.slug !== a.slug && x.lang === a.lang && x.category_slug === a.category_slug && !x.scaduto && !!(x.thumb || x.image))
    .slice(0, n)
}

// Articoli in evidenza (per gli hero a tutto schermo). Prima gli articoli con una
// POSIZIONE fissata a mano dal gestionale (evidenza_pos 1..n: 1 = grande in cima),
// poi si riempiono gli slot liberi coi featured più recenti e, se non bastano, con
// gli altri articoli. Sempre solo articoli con immagine.
export function articoliInEvidenza(lang: Lang, n = 3, soloScelti = false): (Articolo | null)[] {
  const l = articoliByLang(lang).filter(a => (a.image || a.thumb) && !a.scaduto)
  const slot: (Articolo | null)[] = new Array(n).fill(null)
  const usati = new Set<string>()
  for (const a of l) {
    const p = a.evidenza_pos
    if (p && p >= 1 && p <= n && !slot[p - 1]) { slot[p - 1] = a; usati.add(a.slug) }
  }
  // posti in piu' della stessa notizia (editor, 09.11.2026): dopo i posti principali, sui posti rimasti liberi
  for (const a of l) for (const p of a.ev_multi || []) {
    if (p !== a.evidenza_pos && p >= 1 && p <= n && !slot[p - 1]) { slot[p - 1] = a; usati.add(a.slug) }
  }
  // Posti senza articolo scelto: le notizie piu' recenti, nient'altro (Cirano, 05.11.2026). Prima passavano
  // davanti quelle con la stella «In prima pagina» (featured), anche vecchie di settimane: cosi' «Del Piero
  // contro Ronaldinho» (28.10) tornava in apertura ogni volta che il posto 1 restava vuoto, per esempio quando
  // l'articolo messo al posto 1 era programmato per una data futura e non era ancora uscito.
  // soloScelti (prima pagina, 11.11.2026): i posti vuoti restano null e li riempie HomeLocale con le notizie
  // NON gia' nelle Ultime News, cosi' la notizia appena pubblicata resta sotto l'apertura.
  if (soloScelti) return slot
  const pool = l.filter(a => !usati.has(a.slug))
  let k = 0
  for (let i = 0; i < n; i++) { if (!slot[i]) slot[i] = pool[k++] || null }
  return slot.filter(Boolean) as Articolo[]
}

// Articoli con video (per la sezione "Video della settimana")
// Prima quelli scelti nel gestionale (Articoli > Video della settimana), i piu' recenti;
// se sono meno di n si completa con gli ultimi video pubblicati.
export function articoliConVideo(lang: Lang, n = 2): Articolo[] {
  const conVideo = articoliByLang(lang).filter(a => a.video && (a.image || a.thumb))
  // prima i video della settimana, poi del mese, poi in evidenza; poi gli ultimi pubblicati
  const ordine = { settimana: 0, mese: 1, evidenza: 2 } as const
  const scelti = conVideo.filter(a => a.video_settimana).sort((x, y) => ordine[x.video_tipo || 'settimana'] - ordine[y.video_tipo || 'settimana'])
  const altri = conVideo.filter(a => !a.video_settimana && !a.scaduto)
  return [...scelti, ...altri].slice(0, n)
}

/** Video della home con un numero per tipo, scelto nella Regia del sito (scheda Video, 03.11.2026).
 *  Se mancano video della settimana o del mese scelti, il posto lo prende l'ultimo video pubblicato. */
export function videoHome(lang: Lang, q: { settimana: number; mese: number; altri: number }): Articolo[] {
  const conVideo = articoliByLang(lang).filter(a => a.video && (a.image || a.thumb))
  const di = (t: 'settimana' | 'mese' | 'evidenza') => conVideo.filter(a => a.video_settimana && (a.video_tipo || 'settimana') === t)
  // Solo i video scelti nell'editor (Video della settimana, del mese, In evidenza): un video segnato «No»
  // non esce mai in home, nemmeno per riempire i posti liberi (Cirano, 08.11.2026)
  const resto = di('evidenza')
  return [...di('settimana').slice(0, q.settimana), ...di('mese').slice(0, q.mese), ...resto].slice(0, q.settimana + q.mese + q.altri)
}

// Ultimi articoli di una categoria per una data lingua
export function articoliByCategoriaLang(catSlug: string, lang: Lang, n = 4): Articolo[] {
  return tuttiArticoli().filter(a => a.lang === lang && a.category_slug === catSlug).slice(0, n)
}

// Le categorie di una lingua, ordinate per numero di articoli
export function categoriePrincipali(lang: Lang, n = 3): { cat: Categoria; articoli: Articolo[] }[] {
  const cats = tutteCategorie().filter(c => c.lang === lang)
  const withArts = cats
    .map(cat => ({ cat, articoli: tuttiArticoli().filter(a => a.lang === lang && a.category_slug === cat.slug) }))
    .filter(x => x.articoli.length >= 3)
    .sort((a, b) => b.articoli.length - a.articoli.length)
  return withArts.slice(0, n)
}
