import type { CSSProperties } from 'react'
import Link from '@/components/Link'
import {
  articoliByLang, articoliHome, disponiPosti, leggiDi, diAutore, articoliInEvidenza, videoHome,
  categoriePrincipali, categoriaBySlug, articoliByCategoriaLang, articoliPerZona, articoliCitanoZona, articoliItalia, CINEMA_SLUG, type Lang, type Articolo,
  traduzioniDi, articoloBySlug,
} from '@/lib/content'
import type { ZonaFascia } from '@/lib/regioni'
import { coordArticolo, luogoArticolo } from '@/lib/luoghi-coord'
import { dataEv, nomeCittaFiltro, eventiPathL } from '@/lib/eventi-i18n'
import { tuttiEventi, eventoInLingua } from '@/lib/eventi'
import { ProssimiEventi } from '@/components/EventiCalendario'
import DallaTuaRegione, { type CardRegione } from '@/components/DallaTuaRegione'
import ArticleCard from '@/components/ArticleCard'
import HomeLavoro from '@/components/lavoro/HomeLavoro'
import { stileFoto, posizioneVerticale, type Focus } from '@/lib/foto-focus'
import BannerSlot from '@/components/BannerSlot'
import BackgroundBanner from '@/components/BackgroundBanner'
import NewsletterForm from '@/components/NewsletterForm'
import { rubricheHome, blocchiHome, quantitaHome, titoloStretto, evidenzaRegione, esclusiRegione, schermoRubrica, aperturaMobile, homeEventi } from '@/lib/impostazioni'
import { imgProps, sizesCover } from '@/lib/img'
import { colonneGriglia } from '@/lib/griglia'
import { conFotoPosto, posManuale, conZoom, zoomPosto, scalaIntera, sfondoSfocato } from '@/lib/foto-card'
import { dateNelTesto } from '@/lib/scadenze'

// «Dalla tua regione», annunci di eventi (Cirano, 09.11.2026): la rubrica Eventi nelle 4 lingue.
const RUBRICHE_EVENTI = new Set(['eventi', 'events', 'evenements', 'veranstaltungen'])
const EVENTO_GIORNI = 30
const eEvento = (a: Articolo) => RUBRICHE_EVENTI.has(a.category_slug || '')
// Un annuncio e' ancora attuale se e' recente o se cita una data non ancora passata (titolo, sottotitolo
// (solo titolo e sottotitolo: il corpo di un resoconto cita spesso il tour dell'anno dopo): «Canto delle Creature» del 13.03 per il concerto del 26.03 a novembre non lo e' piu'.
function eventoAttuale(a: Articolo, oggi = Date.now()): boolean {
  if (!a.date) return false
  if (new Date(a.date).getTime() >= oggi - EVENTO_GIORNI * 86400000) return true
  const oggi0 = new Date(oggi); const g = Date.UTC(oggi0.getUTCFullYear(), oggi0.getUTCMonth(), oggi0.getUTCDate())
  const testo = `${a.title}\n${a.subtitle || ''}`
  return dateNelTesto(testo, a.date).some(t => t >= g)
}
// Notizie ed eventi alternati per data, con al massimo 2 eventi in ogni gruppo di 5 (un giro della fascia).
// Se le notizie finiscono si completa con gli eventi rimasti, e viceversa.
function mixRegione(notizie: Articolo[], eventi: Articolo[], n: number): Articolo[] {
  const out: Articolo[] = []
  let i = 0, j = 0
  while (out.length < n && (i < notizie.length || j < eventi.length)) {
    const gruppo = out.slice(out.length - (out.length % 5))
    const eventiNelGruppo = gruppo.filter(eEvento).length
    const ev = eventi[j], nt = notizie[i]
    const prendiEvento = ev && (!nt || (eventiNelGruppo < 2 && (ev.date || '') > (nt.date || '')))
    out.push(prendiEvento ? eventi[j++] : notizie[i++])
  }
  return out
}

// Una fascia di home costruita su una rubrica scelta a mano nel gestionale.
function sezioneDaSlug(slug: string, lang: Lang) {
  const cat = categoriaBySlug(slug)
  if (!cat) return null
  // Filtra SEMPRE per lingua: una rubrica scelta a mano non deve mai mischiare le
  // versioni tradotte dello stesso articolo sulla home di un'altra lingua.
  const articoli = articoliByCategoriaLang(slug, lang, 30).filter(a => !a.scaduto).slice(0, quantitaHome().rubrica)
  return articoli.length ? { cat, articoli } : null
}

const L: Record<Lang, {
  ultime: string; altre: string; tutte: string; tutteNotizie: string; evidenza: string; video: string; cinema: string;
  nlTitolo: string; nlTesto: string; scopri: string;
}> = {
  it: { ultime: 'Ultime News', altre: 'Altre notizie', tutte: 'Tutte', tutteNotizie: 'Tutte le notizie', evidenza: 'News in evidenza', video: 'Video della settimana', cinema: 'Al cinema', nlTitolo: 'Iscriviti alla nostra newsletter', nlTesto: 'Ricevi una sintesi mensile delle nostre storie più importanti direttamente nella tua casella di posta.', scopri: 'Scopri di più' },
  de: { ultime: 'Aktuelle News', altre: 'Weitere News', tutte: 'Alle', tutteNotizie: 'Alle News', evidenza: 'Im Fokus', video: 'Video der Woche', cinema: 'Im Kino', nlTitolo: 'Abonniere unseren Newsletter', nlTesto: 'Erhalte monatlich eine Zusammenfassung unserer wichtigsten Geschichten direkt in dein Postfach.', scopri: 'Mehr erfahren' },
  fr: { ultime: 'Dernières nouvelles', altre: 'Autres actualités', tutte: 'Toutes', tutteNotizie: 'Toutes les actualités', evidenza: 'À la une', video: 'Vidéo de la semaine', cinema: 'Au cinéma', nlTitolo: 'Abonne-toi à notre newsletter', nlTesto: 'Reçois chaque mois un résumé de nos histoires les plus importantes directement dans ta boîte mail.', scopri: 'En savoir plus' },
  en: { ultime: 'Latest news', altre: 'More news', tutte: 'All', tutteNotizie: 'All news', evidenza: 'Featured news', video: 'Video of the week', cinema: 'At the cinema', nlTitolo: 'Subscribe to our newsletter', nlTesto: 'Receive a monthly digest of our most important stories straight to your inbox.', scopri: 'Discover more' },
}

// "di La Redazione" è un autore generico/redazionale: in prima pagina non lo
// mostriamo (è rumore; le firme vere restano).
const genericoReda = (n?: string | null) => !!n && /redazione|redaktion|rédaction|newsroom/i.test(n)

// Crop della foto grande: quello scelto nel gestionale o quello automatico (volti in
// alto, scripts/hero-crop.mjs), lo stesso della hero dell'articolo. Vale solo quando
// si mostra proprio la foto grande (la copertina e' un'altra immagine).
// Ogni spazio passa la SUA proporzione (larghezza/altezza su schermo largo): il crop
// si calcola dal punto focale della foto mostrata (grande o copertina).
const posFoto = (a: Articolo, src: string | null | undefined, ratio: number) =>
  !src ? undefined
  : src === a.image ? stileFoto(a.focus_image, ratio, a.foto_pos_y)
  : src === a.thumb ? stileFoto(a.focus_thumb, ratio)
  : undefined

// Foto per le card verticali 4:5 di «Dalla tua regione» (20.10.2026: si vedevano sfocate).
// Si sceglie, tra copertina e foto grande, quella con piu' pixel utili nel ritaglio 4:5
// (la copertina e' spesso piccola, ~900 px, e allargata a tutta card si sgranava), poi il
// ritaglio si centra sui volti anche in orizzontale, non solo in verticale.
const R45 = 0.8
// Da tablet in su la card e' quadrata (versione D, Cirano 31.10.2026): ritaglio su 1:1.
const R_CARD = 1
// Su telefono la card e' piu' bassa del 35% (20.10.2026): 16/13 invece di 4/5. Il
// ritaglio cambia, quindi serve una SECONDA posizione calcolata su quella proporzione,
// altrimenti la finestra piu' larga taglia la faccia che il 4:5 teneva dentro.
const R_MOB = 16 / 13
const pixelUtili = (f: Focus | null | undefined) => (f && f.w && f.h ? Math.min(f.w, f.h * R_CARD) : 0)

// object-position del ritaglio per una proporzione, sulla foto gia' scelta.
function posCard(a: Articolo, usaGrande: boolean, ratio: number): string | null {
  const f = usaGrande ? a.focus_image : a.focus_thumb
  const y = usaGrande ? (a.foto_pos_y ?? posizioneVerticale(f, ratio)) : posizioneVerticale(f, ratio)
  let x: number | null = null
  if (f && f.w && f.h && f.fl != null && f.fr != null) {
    const cw = (f.h * ratio) / f.w // larghezza della finestra, in frazione della larghezza della foto
    if (cw < 0.999) {
      const x0 = Math.max(0, Math.min(1 - cw, (f.fl + f.fr) / 2 - cw / 2))
      x = Math.round(x0 / (1 - cw) * 100)
    }
  }
  return x == null && y == null ? null : `${x ?? 50}% ${y ?? 50}%`
}

// Abbassare la card del 35% taglierebbe il volto in 45 foto su 2.120 (misurato sul
// catalogo volti il 20.10.2026): con una finestra piu' bassa certi primi piani non ci
// stanno piu' in altezza. Per quelle poche la card resta alta quanto basta a tenere
// dentro il volto piu' l'aria sopra la testa, mai piu' del 4:5 di prima. Le altre,
// il 97%, prendono il 35% pieno.
function ratioMobile(f: Focus | null | undefined): number {
  if (!f || !f.w || !f.h || f.ft == null || f.fb == null) return R_MOB
  const chNecessario = (f.fb - f.ft) / 0.88 // il volto piu' il 12% di aria, come posizioneVerticale
  if (!(chNecessario > 0)) return R_MOB
  return Math.max(R45, Math.min(R_MOB, f.w / (f.h * chNecessario)))
}

// Punto scelto a mano nella finestra 4:5 del gestionale, portato su una cornice diversa (Cirano, 09.12.2026:
// la foto con Del Piero, verticale 3:4, nel 4:5 si vede quasi intera e l'altezza scelta non conta; sul
// telefono la card e' orizzontale, prendeva l'84% e tagliava le teste). Se nel 4:5 un lato era tagliato
// meno del 12% il punto su quel lato non e' una scelta vera: vale il taglio automatico sui volti.
function manSuCornice(man: string | null, auto: string | null, f: Focus | null | undefined, r: number): string | null {
  if (!man) return auto
  if (!auto || !f?.w || !f?.h) return man
  const ph = f.w / f.h
  const [mx, my] = man.split(' '), [ax, ay] = auto.split(' ')
  const tagliaV = ph < R45 ? 1 - ph / R45 : 0, tagliaH = ph > R45 ? 1 - R45 / ph : 0
  // il rilevamento dei volti a volte ne trova uno solo: nelle foto verticali le teste stanno nella meta' alta
  const y = ph < r && tagliaV < 0.12 ? (ph < 1 ? `${Math.min(parseFloat(ay) || 45, 45)}%` : ay) : my
  const x = ph > r && tagliaH < 0.12 ? ax : mx
  return `${x} ${y}`
}

// pos43: taglio per la foto 4:3 del carosello sul telefono (28.10.2026: usava quello del 4:5 e tagliava le teste)
function fotoCard45(art: Articolo): { src: string | null; pos: string | null; posM: string | null; arM: string; pos43: string | null } {
  const a = conFotoPosto(art, 'regione') // foto di «Dalla tua regione» scelta nel gestionale (se no quella delle card)
  // punto scelto a mano per «Dalla tua regione» nella finestra Foto e video (02.11.2026): vale per tutte le cornici
  const man = posManuale(art, 'regione')
  // La foto si sceglie una volta sola, sul 4:5 che e' il ritaglio piu' esigente in
  // altezza: la stessa immagine serve bene anche la cornice piu' bassa del telefono.
  const scelta = fotoCardScelta(a, R_CARD)
  if (scelta) {
    const f = scelta.src === a.image ? a.focus_image : a.focus_thumb
    const rM = ratioMobile(f)
    return { src: scelta.src, pos: man ?? scelta.pos, posM: manSuCornice(man, fotoCardScelta(a, rM)?.pos ?? scelta.pos, f, rM), arM: rM.toFixed(4), pos43: manSuCornice(man, fotoCardScelta(a, 4 / 3)?.pos ?? scelta.pos, f, 4 / 3) }
  }
  // Nelle card la copertina, la grande solo se manca (Cirano, 23.10.2026; lib/foto-card.ts)
  // copertina uguale alla grande: valgono le misure della grande; quelle della copertina possono essere
  // rimaste di una foto vecchia (Del Piero, 09.12.2026: misure orizzontali su una foto verticale)
  const usaGrande = !!a.image && (!a.thumb || a.thumb === a.image)
  const src = usaGrande ? a.image! : (a.thumb || null)
  if (!src) return { src: null, pos: null, posM: null, arM: R_MOB.toFixed(4), pos43: null }
  const rM = ratioMobile(usaGrande ? a.focus_image : a.focus_thumb)
  const fF = usaGrande ? a.focus_image : a.focus_thumb
  return { src, pos: man ?? posCard(a, usaGrande, R_CARD), posM: manSuCornice(man, posCard(a, usaGrande, rM), fF, rM), arM: rM.toFixed(4), pos43: manSuCornice(man, posCard(a, usaGrande, 4 / 3), fF, 4 / 3) }
}

// Punto focale scelto a mano nel gestionale (foto_meta.card, sulla foto grande) -> object-position
// per una cornice di proporzione `ratio`. Stesso conto di posDaFocale in tuttoitalia-platform
// (ArticoloEditor.tsx), cosi' il sito mostra il taglio dell'anteprima.
function fotoCardScelta(a: Articolo, ratio: number): { src: string; pos: string } | null {
  // punto scelto nel gestionale sulla foto della card: la copertina, la grande solo se manca
  const k = a.card_focus
  const src = a.thumb || a.image
  if (!k || !src) return null
  const f = src === a.thumb ? a.focus_thumb : a.focus_image
  if (!f || !f.w || !f.h) return { src, pos: `${k.x}% ${k.y}%` }
  const fr = f.w / f.h
  const asse = (v: number, vis: number) => vis >= 0.999 ? 50 : Math.round(Math.max(0, Math.min(1, (v / 100 - vis / 2) / (1 - vis))) * 100)
  return { src, pos: `${asse(k.x, Math.min(1, ratio / fr))}% ${asse(k.y, Math.min(1, fr / ratio))}%` }
}
// Foto e taglio delle miniature in prima pagina (Ultime News 1:1, colonna notizie 4:3):
// il punto scelto nel gestionale se c'e', altrimenti la copertina col taglio automatico.
function fotoMini(art: Articolo, ratio: number): { src: string; pos?: CSSProperties } | null {
  const r = fotoMini0(art, ratio)
  // ingrandimento scelto con + e − nella finestra Foto e video (05.11.2026)
  return r ? { ...r, pos: conZoom(art, ratio === 1 ? 'mini' : 'riga', r.pos, undefined, r.src) } : null
}
function fotoMini0(art: Articolo, ratio: number): { src: string; pos?: { objectPosition: string } } | null {
  const a = conFotoPosto(art, ratio === 1 ? 'mini' : 'riga') // foto scelta nel gestionale per la miniatura o la riga
  // punto scelto a mano nella finestra Foto e video (02.11.2026): vince su tutto
  const man = posManuale(art, ratio === 1 ? 'mini' : 'riga')
  if (man) { const s = fotoCardScelta(a, ratio)?.src || a.thumb || a.image; if (s) return { src: s, pos: { objectPosition: man } } }
  // posizione spostata a mano con la barra del gestionale (02.11.2026): vince sul taglio automatico
  const mano = ratio === 1 ? a.card_pos_mini : a.card_pos_riga
  if (mano != null) { const s = fotoCardScelta(a, ratio)?.src || a.thumb || a.image; if (s) return { src: s, pos: { objectPosition: `${mano}% ${mano}%` } } }
  const scelta = fotoCardScelta(a, ratio)
  if (scelta) return { src: scelta.src, pos: { objectPosition: scelta.pos } }
  const src = a.thumb || a.image
  return src ? { src, pos: posFoto(a, src, ratio) } : null
}

// Notizia principale, disposizione «Orizzontale» (27.10.2026). Da tablet in su: foto 4:3 a
// sinistra, rubrica, titolo intero, sottotitolo e «Leggi l'articolo» a destra. Sul telefono resta
// lo stile B (foto con il titolo sopra, sfocatura dietro al testo). Una sola immagine per
// tutte e due: il ritaglio cambia con la proporzione (--pm telefono, --pd tablet e computer).
// Sul telefono (03.11.2026) la card era 4:5, troppo alta: la proporzione si sceglie nel gestionale
// (sito_impostazioni.home.aperturaMobile, di serie quadrata); punto e ingrandimento hanno un posto
// loro, «Apertura sul telefono» nella finestra Foto e video (foto_meta.posti.apertura_m, piccola.zoom_m).
function LeadOrizzontale({ a: art }: { a: Articolo }) {
  const a = conFotoPosto(art, 'apertura') // copertina o hero, scelta nel gestionale
  const src = a.thumb || a.image
  const cat = a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')
  const f = src === a.image ? a.focus_image : a.focus_thumb
  const fr = f && f.w && f.h ? f.w / f.h : null
  const sizes = [sizesCover(fr, 4 / 3, [['(min-width: 1320px)', 720, 'px'], ['(min-width: 768px)', 56, 'vw']]), sizesCover(fr, aperturaMobile(), [[null, 100, 'vw']], Math.max(1.05, art.apertura_zoom_m ?? 1))].join(', ')
  const man = posManuale(art, 'apertura') // punto scelto a mano nella finestra Foto e video (02.11.2026)
  const pos = (r: number) => man ?? posFoto(a, src, r)?.objectPosition ?? 'center 18%'
  const rM = aperturaMobile()
  // foto sua sul telefono (foto_meta.foto_posti.apertura_m, 09.12.2026): senza, la stessa del computer
  const aM = conFotoPosto(art, 'apertura_m')
  const srcM = aM.thumb || aM.image || src
  const diversaM = !!srcM && srcM !== src
  const posM = posManuale(art, 'apertura_m') ?? (diversaM ? posFoto(aM, srcM, rM)?.objectPosition ?? 'center 18%' : pos(rM))
  // da 80% a 300% (sotto il 100% dal 05.11.2026: l'inquadratura si rimpicciolisce e i bordi mostrano la foto sfocata)
  const zoomM = art.apertura_zoom_m && art.apertura_zoom_m !== 1 ? Math.max(0.5, Math.min(3, art.apertura_zoom_m)) : null
  // foto intera rimpicciolita sul telefono (09.12.2026): contain piu' scale, sfondo sfocato
  const sM0 = Number((art.zoom_posti as Record<string, number> | undefined)?.apertura_m_s)
  const interaM = zoomM && zoomM < 1 && sM0 >= 1 ? Math.min(4, sM0) : null
  // da tablet in su: ingrandimento (foto_meta.zoom_posti.apertura) e riquadro 150 px piu' alto (05.11.2026)
  const zoomD = zoomPosto(art, 'apertura')
  // foto intera rimpicciolita da tablet in su (09.12.2026): contain piu' scale, sfondo sfocato intorno
  const interaD = scalaIntera(art, 'apertura')
  // pixel in piu' da 1 a 150 (barra verde nel gestionale, 05.11.2026); true dei primi articoli = 150
  const alta = art.apertura_alta === true ? 150 : Math.max(0, Math.min(150, Number(art.apertura_alta) || 0))
  // foto alzata sul telefono (foto_meta.alza_posti.apertura_m, Cirano 11.11.2026): sale fino al 40% e sotto il suo
  // bordo inferiore specchiato e sfocato riempie lo spazio, come «Articolo sul telefono»; da tablet in su niente
  const alzaM = Math.max(0, Math.min(40, Number(art.alza_posti?.apertura_m) || 0))
  return (
    // data-no-zona: la notizia d'apertura la sceglie la redazione e si vede a tutti, anche se e'
    // «Solo per una zona» (components/ZoneNotizie.tsx la nascondeva a chi e' fuori zona, 27.10.2026)
    <Link data-no-zona href={`/news/${a.slug}`} className="group relative block md:grid md:grid-cols-[1.25fr_1fr] md:gap-8 lg:gap-10 md:items-center">
      <span className={`relative block zoom-foto !rounded-[20px] md:!rounded-[18px] ${alta ? '[container-type:inline-size]' : ''}`}>
        {src ? (
          // zoom sul telefono: la cornice ingrandisce attorno al punto scelto (come la hero con zoom,
          // object-position piu' scale con lo stesso punto come origine); da tablet in su niente zoom
          <>
          {/* zoom sotto il 100% (05.11.2026): dietro la foto rimpicciolita la stessa foto sfocata riempie i bordi */}
          {zoomM && zoomM < 1 && !interaM && (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...imgProps(srcM, '100vw', [640])} alt="" aria-hidden loading="eager"
              className="md:hidden absolute inset-0 w-full h-full object-cover scale-110 blur-[14px]" style={{ objectPosition: posM }} />
          )}
          <span className={`block relative [transform:var(--zm,none)] [transform-origin:var(--pm)] md:![transform:none] ${zoomM && zoomM < 1 && !interaM ? 'overflow-hidden rounded-[14px] md:rounded-none' : ''} ${alzaM ? 'max-md:[translate:0_var(--alzam)]' : ''}`}
            style={{ '--pm': posM, ...(zoomM && !interaM ? { '--zm': `scale(${zoomM})` } : {}), ...(alzaM ? { '--alzam': `-${alzaM}%` } : {}) } as CSSProperties}>
            {alzaM > 0 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...imgProps(srcM, '100vw', [480, 640])} alt="" aria-hidden="true" loading="lazy" decoding="async"
                className="md:hidden absolute left-0 top-full w-full h-full object-cover" style={{ objectPosition: posM, transform: 'scaleY(-1)', filter: 'blur(6px)' }} />
            )}
            <picture className="contents">
            {diversaM && <source media="(max-width: 767px)" srcSet={imgProps(srcM, '100vw', [640, 960, 1200]).srcSet || srcM!} sizes="100vw" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(src, sizes, [640, 960, 1200, 1600, 2000])} alt={a.title} fetchPriority="high"
              className={`w-full aspect-[var(--arm)] object-cover block bg-line [--po:var(--pm)] md:[--po:var(--pd)] ${alta ? 'md:aspect-auto md:h-[calc(75cqw+var(--alta))]' : 'md:aspect-[4/3]'} ${zoomD ? 'md:[scale:var(--zd)] md:[transform-origin:var(--pd)]' : ''} ${interaD && src ? 'md:!object-contain md:bg-cover md:bg-center md:[background-image:var(--sf)]' : ''} ${interaM && src ? 'max-md:!object-contain max-md:bg-cover max-md:bg-center max-md:[background-image:var(--sfm)] max-md:[scale:var(--sm)] max-md:[transform-origin:var(--pm)]' : ''}`}
              style={{ '--arm': rM.toFixed(4), '--pm': posM, '--pd': man ?? pos(alta ? 700 / (525 + alta) : 4 / 3), objectPosition: 'var(--po)', ...(alta ? { '--alta': alta + 'px' } : {}), ...(zoomD ? { '--zd': String(interaD ?? zoomD) } : {}), ...((interaD || interaM) && src ? { '--sf': sfondoSfocato(src), '--sfm': sfondoSfocato(srcM || src) } : {}), ...(interaM ? { '--sm': String(interaM) } : {}) } as CSSProperties} />
            </picture>
          </span>
          </>
        ) : <span className="block w-full aspect-[var(--arm)] md:aspect-[4/3] bg-night" style={{ '--arm': rM.toFixed(4) } as CSSProperties} />}
        {/* Telefono: sfocatura e sfumatura dietro al titolo (27.10.2026), come prima */}
        <span className="md:hidden absolute inset-0 pointer-events-none backdrop-blur-[14px] backdrop-saturate-[.9] [mask-image:linear-gradient(to_top,#000_0%,#000_38%,transparent_62%)] [-webkit-mask-image:linear-gradient(to_top,#000_0%,#000_38%,transparent_62%)]" />
        <span className="md:hidden absolute inset-0 pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,.85)_0%,rgba(0,0,0,.6)_35%,rgba(0,0,0,0)_65%)]" />
      </span>
      <span className="absolute md:static left-0 right-0 bottom-0 z-10 block p-5 sm:p-7 md:p-0 text-white md:text-ink">
        {cat && <span className="inline-block bg-white md:bg-transparent text-primary font-sans font-bold text-[11px] md:text-[12px] leading-none tracking-[.08em] md:tracking-[.12em] uppercase px-2.5 py-1.5 md:p-0 rounded-full">{cat}</span>}
        <h1 className="font-sans font-extrabold md:font-black text-[26px] leading-[1.1] sm:text-[34px] md:text-[30px] lg:text-[40px] xl:text-[44px] md:leading-[1.06] tracking-[-.02em] mt-3 mb-2.5 text-white md:text-ink md:group-hover:text-primary transition-colors">{/* apertura: telefono titolo breve (Cirano, 05.11.2026), desktop sempre titolo intero (Cirano, 14.11.2026) */}{titoloStretto(a) !== a.title ? <><span className="md:hidden">{titoloStretto(a)}</span><span className="hidden md:inline">{a.title}</span></> : a.title}</h1>
        {a.subtitle && <span className="block font-sans text-[15.5px] md:text-[17px] leading-[1.45] text-white/90 md:text-corpo line-clamp-2 md:line-clamp-3 max-w-[60ch]">{a.subtitle}</span>}
        {a.author && !genericoReda(a.author) && <span className="block font-sans text-[13px] text-white/75 md:text-corpo mt-2">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
        <span className="hidden md:inline-block mt-4 font-sans font-bold text-[15px] text-ink border-b-2 border-primary pb-0.5">{leggiDi(a)}</span>
      </span>
    </Link>
  )
}

// Sezione a due colonne della prima pagina (Ultime News, Altre notizie): righe tutte uguali,
// foto 4:3 da 150x112 a sinistra (+25% rispetto alla simulazione, Cirano 27.10.2026), rubrica e titolo breve.
// «Ultime News» in grande (Cirano, 02.11.2026, variante A della simulazione
// https://claude.ai/artifact/5sU1cukUtmUEiseXCFW5qY): foto e testi +20% sul computer (foto 180x135,
// titolo 20,5 px, rubrica 13 px), testata con filetto rosso e riga nera come le rubriche, sotto il
// titolo la data e l'autore. Sul tablet resta la misura di prima, se no il titolo non ci sta.
const LOCALE_DATA: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const firmaRedazione = (n?: string | null) => genericoReda(n) || /tuttoitalia/i.test(n || '')
function SezioneRighe({ titolo, href, tutte, articoli, grande, lang }: { titolo: string; href?: string; tutte?: string; articoli: Articolo[]; grande?: boolean; lang?: Lang }) {
  const quando = (d?: string | null) => (d && lang ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString(LOCALE_DATA[lang], { day: 'numeric', month: 'short' }) : '')
  return (
    <section className={grande ? 'rounded-[22px] bg-[#f7f5f1] dark:bg-[#202226] px-6 lg:px-[30px] pt-6 lg:pt-7 pb-5 lg:pb-7' : undefined}>
      {grande ? (
        <div className="flex items-end justify-between gap-4 mb-2 lg:mb-3">
          <h2 className="relative pt-3 font-sans font-black text-[26px] lg:text-[28px] leading-none tracking-[-.02em] text-ink before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">
            {href ? <Link href={href} className="hover:text-primary">{titolo}</Link> : titolo}
          </h2>
          {href && tutte && <Link href={href} className="font-sans font-bold text-[15px] text-primary hover:underline whitespace-nowrap">{tutte} ›</Link>}
        </div>
      ) : (
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="font-sans font-extrabold text-[20px] tracking-[-.01em] text-ink">{href ? <Link href={href} className="hover:text-primary">{titolo}</Link> : titolo}</h2>
          {href && tutte && <Link href={href} className="font-sans font-semibold text-[14px] text-primary hover:underline">{tutte}</Link>}
        </div>
      )}
      <div className={`grid grid-cols-2 ${grande ? 'gap-x-7 lg:gap-x-10 gap-y-1' : 'gap-x-7'}`}>
        {articoli.map(a => {
          const m = fotoMini(a, 4 / 3)
          const firma = a.author && !firmaRedazione(a.author) ? a.author.replace(/\s*\([^)]*\)\s*$/, '') : ''
          return (
            <Link key={a.id} href={`/news/${a.slug}`} className={`group flex items-center min-w-0 ${grande ? 'gap-4 lg:gap-5 py-3 lg:py-3.5' : 'gap-4 py-4 border-b border-line'}`}>
              <span className={`block shrink-0 overflow-hidden bg-line ${grande ? 'w-[150px] h-[112px] lg:w-[180px] lg:h-[135px] rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,.08)]' : 'w-[150px] h-[112px] rounded-[12px]'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m && <img {...imgProps(m.src, grande ? '360px' : '300px', [160, 320, 480])} alt={a.title} loading="lazy" className="w-full h-full object-cover" style={m.pos} />}
              </span>
              <span className="min-w-0">
                {a.category_name && <span className={`block font-sans font-bold uppercase text-primary ${grande ? 'text-[11px] lg:text-[13px] tracking-[.12em]' : 'text-[11px] tracking-[.1em]'}`}>{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                <span className={`block font-sans font-bold text-ink group-hover:text-primary transition-colors ${grande ? 'text-[16.5px] leading-[1.28] lg:text-[20.5px] lg:leading-[1.22] mt-1 lg:mt-1.5 [text-wrap:balance]' : 'text-[16.5px] leading-[1.28] mt-1'}`}>{titoloStretto(a)}</span>
                {grande && (quando(a.date) || firma) && <span className="hidden lg:block font-sans text-[13.5px] text-meta mt-1.5">{[quando(a.date), firma].filter(Boolean).join(' · ')}</span>}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

// Hero a tutto schermo "News in evidenza" (fullscreen-post del sito storico).
// Etichetta sopra la foto, meta + titolo + "Leggi l'articolo" sottolineato in
// basso sopra lo scrim, come su www.tuttoitalia.ch.
// riquadro: largo quanto la griglia della pagina, angoli arrotondati (rubriche, «A tutto schermo»,
// Cirano 03.11.2026, simulazione «Sport 2»); senza, da bordo a bordo come in home.
// suChiaro: la notizia sta su fondo chiaro (seconda «News in evidenza» della home); la prima resta sul nero
// perche' continua nella fascia scura «Video della settimana» subito sotto
export function FullscreenHero({ a, label, lang, riquadro, suChiaro, posTitolo }: { a: Articolo; label: string; lang: Lang; riquadro?: boolean; suChiaro?: boolean; posTitolo?: { x: number; y: number } }) {
  // «News in evidenza» nella finestra Foto e video del gestionale (Cirano, 09.11.2026): foto sua
  // (foto_meta.foto_posti.evidenza), punto (foto_meta.posti.evidenza) e ingrandimento (zoom_posti.evidenza).
  // Senza scelte resta la foto grande col taglio automatico sui volti.
  const fotoEv = a.foto_posto?.evidenza
  const img = fotoEv || a.image || a.thumb
  if (!img) return null
  const focusImg = img === a.image ? a.focus_image : img === a.thumb ? a.focus_thumb : (a.foto_posto_focus?.[img] ?? null)
  const manEv = posManuale(a, 'evidenza')
  const stileEv = conZoom(a, 'evidenza', manEv ? { objectPosition: manEv } : (posFoto(a, img, 2.57) || stileFoto(focusImg, 2.57)), manEv)
  // Schermi larghi (da 1680 px) col punto loro (foto_meta.posti.evidenza_l, Cirano 09.11.2026): la foto e' alta
  // 560 px su tutta la larghezza, quindi su uno schermo largo si taglia diversamente. Posizione e origine dello
  // zoom passano da variabili CSS, cosi' la media query le puo' cambiare (lo stile in linea vincerebbe sempre).
  const manL = posManuale(a, 'evidenza_l')
  // Un punto per ogni larghezza dello schermo (Cirano, 09.11.2026): 1440 = evidenza, 1920 = evidenza_l,
  // evidenza_<px> le altre. Ogni finestra usa la larghezza salvata piu' vicina: il confine e' a meta' strada.
  // Regole in un <style> con la classe dell'articolo (img.evw-…, piu' specifica delle variabili --pd/--pl).
  // !important (09.11.2026): globals.css ha `.zoom-foto img { object-position: center 18% }`, piu' specifica
  // delle classi della foto, e la foto usciva sempre al 18% dall'alto qualunque punto si scegliesse.
  const puntiW = Object.entries(a.foto_posti || {})
    .map(([k, v]) => [k === 'evidenza' ? 1440 : k === 'evidenza_l' ? 1920 : /^evidenza_\d{3,4}$/.test(k) ? Number(k.slice(9)) : 0, v] as const)
    .filter((x): x is readonly [number, string] => x[0] > 0 && typeof x[1] === 'string' && /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/.test(x[1]))
    .sort((x, y) => x[0] - y[0])
  const classeW = puntiW.length > 1 ? `evw-${String(a.id || a.slug).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24)}` : ''
  const cssW = classeW ? puntiW.map(([w, p], i) => {
    const r = `img.${classeW}{object-position:${p}!important;transform-origin:${p}}`
    return i === 0 ? r : `@media (min-width:${Math.round((puntiW[i - 1][0] + w) / 2)}px){${r}}`
  }).join('') : ''
  const { objectPosition: posD, transformOrigin: origD, ...restoEv } = (stileEv || {}) as React.CSSProperties
  const stileEvVar = { ...restoEv, '--pd': posD || '50% 50%', '--od': origD || posD || '50% 50%', ...(manL ? { '--pl': manL } : {}) } as React.CSSProperties
  // Le scritte vanno dal lato opposto ai volti (su schermo largo; su mobile stanno in basso a tutta larghezza)
  // Nelle rubriche («A tutto schermo», riquadro) la scheda e' identica all'anteprima della Regia del
  // sito nel gestionale (Cirano, 06.11.2026): foto centrata a copertura, sfumatura scura dal basso,
  // etichetta piccola in maiuscolo in alto, titolo grande in basso. Niente targhetta gialla,
  // rubrica, autore e «Leggi l'articolo».
  // Dal 06.11.2026 (Cirano, simulazione «A tutto schermo»): la COPERTINA dell'articolo come nell'anteprima
  // della Regia (prima la foto grande, con loghi e scritte), scritta «In evidenza» tradotta, titolo in Inter.
  // posTitolo: il titolo spostato col mouse nella Regia, in % della scheda (da 640 px in su; sul telefono
  // resta in basso, dove si legge).
  if (riquadro) {
    // «In evidenza nella rubrica» nella finestra Foto e video del gestionale (Cirano, 11.11.2026): foto sua
    // (foto_posto.rubrica_ev), punto e ingrandimento per computer (rubrica_ev) e telefono (rubrica_ev_m, senza
    // segue il computer), altezza (altezza_posti). Senza scelte resta tutto come prima: copertina centrata, 220 px.
    const foto = a.foto_posto?.rubrica_ev || a.thumb || a.image!
    const pos = posTitolo ? { x: Math.max(0, Math.min(60, posTitolo.x)), y: Math.max(0, Math.min(85, posTitolo.y)) } : null
    const pD = posManuale(a, 'rubrica_ev'), pM = posManuale(a, 'rubrica_ev_m') || pD
    const zD = zoomPosto(a, 'rubrica_ev'), zM = zoomPosto(a, 'rubrica_ev_m')
    const sD = scalaIntera(a, 'rubrica_ev'), sM = scalaIntera(a, 'rubrica_ev_m')
    // senza scelta: 400 px computer, 404 px telefono (Cirano, 01.12.2026; stessi valori in PostiFoto.tsx del gestionale)
    const hD = a.altezza_posti?.rubrica_ev || 400, hM = a.altezza_posti?.rubrica_ev_m || 404
    const cls = pD || pM || zD || zM || hD || hM ? `rev-${String(a.id || a.slug).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24)}` : ''
    // regole in un <style>: !important perche' globals.css ha `.zoom-foto img { object-position: center 18% }`
    // s: foto intera rimpicciolita (09.12.2026), contain piu' scale con lo sfondo sfocato
    const foto_ = (p: string | null, z: number | null, s: number | null) => `.${cls} img.rev-f{object-position:${p || 'center'}!important;transform-origin:${p || 'center'};scale:${s || z || 1};${s ? `object-fit:contain!important;background:${sfondoSfocato(foto)} center/cover` : 'object-fit:cover!important;background:none'}}`
    // riquadro alzato (Cirano, 11.11.2026): il titolo scende in fondo alla scheda; senza altezza scelta resta 64 px sotto l'etichetta
    // col titolo spostato nella Regia (pos) il titolo e' assoluto da 640 px: li' margine 0
    const basso = (si: boolean) => si
      ? `.${cls}{display:flex!important;flex-direction:column}.${cls} .rev-t{flex:1;display:flex;flex-direction:column}.${cls} .rev-t h2{margin-top:auto!important;padding-top:40px}`
      : `.${cls}{display:block!important}.${cls} .rev-t{display:block}.${cls} .rev-t h2{margin-top:${pos ? '0' : '4rem'}!important;padding-top:0}`
    const css = cls ? `${foto_(pM, zM, sM)}${hM ? `.${cls}{height:${hM}px!important}${basso(true)}` : ''}@media (min-width:640px){${foto_(pD, zD, sD)}.${cls}{height:${hD ? `${hD}px` : pos ? '220px' : 'auto'}!important}${basso(!!hD && !pos)}}` : ''
    return (
      <section className="container-tt">
        <Link href={`/news/${a.slug}`} className={`group block relative rounded-xl overflow-hidden bg-night min-h-[220px] p-5 zoom-foto ${pos ? 'sm:h-[220px]' : ''} ${cls}`}>
          {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...imgProps(foto, '(min-width: 1320px) 1260px, 100vw', [640, 960, 1200, 1600, 2000])} alt={a.title} loading="lazy" className="rev-f absolute inset-0 w-full h-full object-cover" style={{ objectPosition: 'center' }} />
          <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(0deg,rgba(20,18,15,.85),rgba(20,18,15,.15))' }} />
          <div className="rev-t relative z-10 sm:static">
            <span className="relative block font-sans text-[11px] font-bold uppercase tracking-wider text-white/85">{label}</span>
            <h2 className={`font-extrabold text-[26px] lg:text-[32px] tracking-[-.02em] text-white mt-16 max-w-3xl leading-[1.1] sm:line-clamp-2 [text-wrap:balance] ${pos ? 'sm:absolute sm:mt-0 sm:max-w-[61%] sm:left-[var(--tx)] sm:top-[var(--ty)]' : 'relative'}`}
              style={{ fontFamily: 'Inter, var(--font-roboto), Roboto, Arial, sans-serif', ...(pos ? { ['--tx' as string]: `${pos.x}%`, ['--ty' as string]: `${pos.y}%` } : {}) } as React.CSSProperties}>{a.title}</h2>
          </div>
        </Link>
      </section>
    )
  }
  const fascia = riquadro ? 'px-5 sm:px-7' : 'container-tt'
  return (
    // Su fondo chiaro niente nero dietro la foto: con gli angoli arrotondati restavano quattro spigoli neri e,
    // sotto l'immagine, una riga nera sottile (Cirano, 05.11.2026). Niente anello grigio: la foto e' a tutta larghezza.
    <section className={riquadro ? 'container-tt' : suChiaro ? 'pb-0 mb-[30px]' : 'bg-night pb-0'}>
      <Link href={`/news/${a.slug}`} className={`block relative zoom-foto ${riquadro ? 'rounded-2xl overflow-hidden bg-night' : suChiaro ? '!shadow-none' : '!rounded-none !shadow-none'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(img, riquadro ? '(min-width: 1320px) 1260px, 100vw' : '100vw', [640, 960, 1200, 1600, 2000])} alt={a.title} loading="lazy" className={`block w-full object-cover ![object-position:var(--pd)] [transform-origin:var(--od)] ${classeW} ${manL && !classeW ? 'min-[1680px]:![object-position:var(--pl)] min-[1680px]:[transform-origin:var(--pl)]' : ''} ${riquadro ? 'h-[420px] sm:h-[480px]' : 'h-[420px] sm:h-[560px] max-h-[650px]'}`} style={stileEvVar} />
        {cssW && <style dangerouslySetInnerHTML={{ __html: cssW }} />}
        {/* Etichetta sovrapposta in alto sulla foto: la foto arriva fino in cima, niente piu' barra
            grigio scura sopra (Cirano, 02.11.2026) */}
        <div className="absolute top-0 left-0 right-0 z-10">
          <div className={`${fascia} pt-4 sm:pt-6`}>
            <span className="inline-block bg-[#ffd400] text-[#1b1b1b] font-cooper font-bold text-[17px] leading-none px-3.5 py-2 rounded">{label}</span>
          </div>
        </div>
        <div className="scrim" />
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className={`${fascia} ${riquadro ? 'pb-7 sm:pb-9' : 'pb-8 sm:pb-14'}`}>
            {/* A destra si sposta il BLOCCO (volto a sinistra), ma il testo resta allineato a sinistra: si legge meglio.
                Nel riquadro delle rubriche il blocco sta sempre a sinistra, allineato all'etichetta gialla (Cirano, 05.11.2026). */}
            {/* in home il titolo e' sempre largo, a sinistra, su due righe (Cirano, 05.11.2026 e 01.12.2026). Sul nero gli angoli
                sono dritti (arrotondati lasciavano vedere il nero); su fondo chiaro restano tondi, con 30 px d'aria sotto (Cirano, 01.12.2026). */}
            <div className={!riquadro ? 'max-w-[1120px]' : 'max-w-3xl'}>
              <span className="font-cooper font-bold text-[12px] tracking-[.1em] uppercase text-white">{a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')}</span>
              {a.author && !genericoReda(a.author) && <div className="text-white/80 font-sans text-[14px] mt-1">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</div>}
              {/* nel riquadro delle rubriche il titolo sta su 2 righe a corpo normale: a 45 px andava su tre
                  e copriva la foto (Cirano, 04.11.2026). In home a tutto schermo resta grande. */}
              <h2 className={`font-cooper font-bold text-white mt-2 mb-3 ${riquadro ? 'text-[22px] leading-[1.25] sm:text-[30px] sm:leading-[1.2] line-clamp-2 [text-wrap:balance]' : `text-[28px] leading-8 sm:text-[45px] sm:leading-[52px] [text-wrap:balance]`}`}>{a.title}</h2>
              <span className="inline-block font-cooper font-semibold text-[15px] text-white underline underline-offset-4 decoration-1">
                {leggiDi(a)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </section>
  )
}

// Etichetta sulla card dei video scelti nella Regia del sito (scheda Video, 27.10.2026)
const ETICHETTA_VIDEO: Record<Lang, Record<'settimana' | 'mese' | 'evidenza', string>> = {
  it: { settimana: 'Video della settimana', mese: 'Video del mese', evidenza: 'In evidenza' },
  de: { settimana: 'Video der Woche', mese: 'Video des Monats', evidenza: 'Im Fokus' },
  fr: { settimana: 'Vidéo de la semaine', mese: 'Vidéo du mois', evidenza: 'À la une' },
  en: { settimana: 'Video of the week', mese: 'Video of the month', evidenza: 'Featured' },
}

// Scheda consigliata (Cirano, 03.11.2026): una notizia scelta nella Regia (Prima pagina), sotto
// «Altre notizie» e prima della pubblicita', con la stessa grafica di «Forse cercavi» della 404.
// Si salva in sito_impostazioni.rubrica_schermo.home = { slug italiano, fino }.
const CONSIGLIO: Record<Lang, { eti: string; nota: string; leggi: string; locale: string }> = {
  it: { eti: 'Special', nota: 'Scelto dalla redazione', leggi: 'Leggi l’articolo', locale: 'it-CH' },
  de: { eti: 'Special', nota: 'Von der Redaktion ausgewählt', leggi: 'Artikel lesen', locale: 'de-CH' },
  fr: { eti: 'Special', nota: 'Choisi par la rédaction', leggi: 'Lire l’article', locale: 'fr-CH' },
  en: { eti: 'Special', nota: 'Picked by the editors', leggi: 'Read the article', locale: 'en-GB' },
}
function ConsiglioHome({ a, lang }: { a: Articolo; lang: Lang }) {
  const c = CONSIGLIO[lang] || CONSIGLIO.it
  const m = fotoMini0(a, 16 / 10)
  // Nel blocco Special le teste stanno in alto: non far scendere il ritaglio oltre il 45% della
  // foto, altrimenti taglia le facce (Cirano, 03.11.2026). Si limita solo la Y dell'object-position.
  const posSpeciale = m?.pos ? (() => { const p = m.pos.objectPosition.split(/\s+/); if (p[1]) { const y = parseFloat(p[1]); if (!isNaN(y) && y > 45) p[1] = '45%' } return { objectPosition: p.join(' ') } })() : undefined
  const rub = a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')
  return (
    <section aria-label={c.eti} className="mt-10">
      <p className="font-sans text-[12.5px] font-bold uppercase tracking-[.14em] text-[#0a7343] dark:text-[rgb(var(--ev-verde))]">{c.eti}</p>
      <Link href={`/news/${a.slug}`} className="group mt-3.5 flex flex-wrap items-center gap-5 sm:gap-6 rounded-[22px] border-[1.5px] border-[#bcd9c7] dark:border-[#2f5a40] bg-card p-3 sm:p-[18px] shadow-[0_18px_40px_-30px_rgba(10,115,67,.6)] hover:border-[#0a7343]">
        {m
          ? /* eslint-disable-next-line @next/next/no-img-element */ <img {...imgProps(m.src, '(min-width: 640px) 260px, 92vw', [320, 640])} alt="" loading="lazy" className="w-full aspect-[4/3] sm:aspect-auto sm:w-[260px] sm:h-[160px] rounded-[14px] object-cover bg-line/50 flex-none" style={posSpeciale} />
          : <span className="w-full aspect-[4/3] sm:aspect-auto sm:w-[260px] sm:h-[160px] rounded-[14px] bg-line/50 flex-none" />}
        <span className="flex-[1_1_320px] min-w-0">
          <span className="block font-sans text-[12px] font-bold uppercase tracking-[.08em] text-primary">{rub /* senza data (Cirano, 06.11.2026) */}</span>
          <span className="block mt-2 font-cooper font-bold text-ink text-[21px] sm:text-[27px] leading-tight group-hover:underline decoration-line underline-offset-4">{a.title}</span>
          <span className="mt-3.5 flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center rounded-full bg-[#0a7343] text-white font-sans font-semibold text-[15px] px-5 py-2.5">{c.leggi} →</span>
            <span className="font-sans text-[13px] text-meta">{c.nota}</span>
          </span>
        </span>
      </Link>
    </section>
  )
}

export default function HomeLocale({ lang }: { lang: Lang }) {
  const t = L[lang]
  // Digest di prima pagina nell'ordine deciso dal pannello «Anteprima Home»
  // (home_pos a mano, poi per data). Gli hero in evidenza restano su evidenza_pos.
  const arts = articoliHome(lang)
  const evid = articoliInEvidenza(lang, 3) as Articolo[]
  const featured = evid[0] ?? arts[0]
  // «News in evidenza» non scelte a mano (Cirano, 11.11.2026): prima prendevano le notizie piu' recenti e le
  // toglievano dalle Ultime News (Bizzarri, penultima pubblicata, spariva da sotto l'apertura). Ora le Ultime
  // News si compongono prima, per data; i posti in evidenza vuoti prendono le notizie seguenti non ancora in pagina.
  const scelti = articoliInEvidenza(lang, 3, true)
  let hero1: Articolo | undefined = scelti[1] ?? undefined
  let hero2: Articolo | undefined = scelti[2] ?? undefined

  const usati = new Set<string>([featured?.slug, hero1?.slug, hero2?.slug].filter(Boolean) as string[])
  // una notizia in apertura o in una fascia resta anche nelle colonne se ci e' stata messa (posti multipli, 09.11.2026)
  const resto = arts.filter(a => !usati.has(a.slug) || !!a.home_multi?.length)
  // Quante notizie per sezione: si decide nella Regia del sito (lib/impostazioni.ts)
  const Q = quantitaHome()
  // Scheda consigliata scelta nella Regia: la versione nella lingua della pagina, con foto
  const cons = schermoRubrica('home')
  const consSlug = cons ? (lang === 'it' ? cons.slug : traduzioniDi(cons.slug)?.[lang]) : undefined
  const consArt = consSlug ? articoloBySlug(consSlug) : undefined
  const consiglio = consArt && consArt.lang === lang && !consArt.scaduto && (consArt.thumb || consArt.image) ? consArt : undefined
  // Posti della prima pagina: 1 = apertura (evidenza_pos 1); 2..1+Q.ultime = colonna «Ultime News»;
  // i successivi = colonna destra con foto. home_pos = numero del posto, fissato nella Regia o
  // dall'editor; gli altri posti si riempiono per data.
  // posto nelle Ultime News e, a parte, posto nella colonna destra (Altre notizie): con piu' posti la stessa
  // notizia puo' stare in tutte e due
  const postoUltime = (a: Articolo) => { const h = (a.home_multi || (a.home_pos ? [a.home_pos] : [])).find(x => x >= 2 && x < 2 + Q.ultime); return h ? h - 2 : null }
  const postoColonna = (a: Articolo) => (a.home_multi || (a.home_pos ? [a.home_pos] : [])).find(x => x >= 2 + Q.ultime) ?? null
  const ordinati = disponiPosti(resto, postoUltime, Q.ultime, true)
  const ultime = ordinati.slice(0, Q.ultime)                     // colonna "Ultime News" accanto alla notizia principale
  // mini-articoli colonna destra: posti fissati + solo notizie con una foto (righe tutte uguali, titolo + miniatura)
  const fissoColonna = (a: Articolo) => postoColonna(a) != null
  const giaInUltime = new Set(ordinati.slice(0, Q.ultime).map(a => a.slug))
  const sidebarMini = disponiPosti(
    [...ordinati.slice(Q.ultime), ...ordinati.slice(0, Q.ultime).filter(a => giaInUltime.has(a.slug) && fissoColonna(a))]
      .filter(a => fissoColonna(a) || a.thumb || a.image),
    a => (fissoColonna(a) ? postoColonna(a)! - 2 - Q.ultime : null), Q.colonna,
  ).slice(0, Q.colonna)

  // Disposizione «Orizzontale» (27.10.2026): due colonne, quindi numeri pari. Se le Ultime News
  // sono dispari l'ultima scende in «Altre notizie»; se poi Altre e' dispari, l'ultima resta fuori.
  {
    const gia = new Set([featured, hero1, hero2, ...ultime, ...sidebarMini].filter(Boolean).map(a => a!.slug))
    const liberi = arts.filter(a => (a.image || a.thumb) && !gia.has(a.slug))
    if (!hero1) hero1 = liberi.shift()
    if (!hero2) hero2 = liberi.shift()
  }
  const ultimeD = ultime.length % 2 ? ultime.slice(0, -1) : ultime
  const altreTutte = [...ultime.slice(ultimeD.length), ...sidebarMini]
  const altreD = altreTutte.length % 2 ? altreTutte.slice(0, -1) : altreTutte
  const hrefUltime = `${lang === 'it' ? '' : `/${lang}`}/ultime-news`

  // Fascia «Dalla tua regione»: notizie della macrozona del visitatore (risolta nel browser).
  // Mai le stesse della prima pagina (featured, Ultime News, sidebar, hero in evidenza):
  // si prendono le successive notizie locali non ancora mostrate.
  // Regola (Cirano, 06.11.2026): una notizia non sta MAI insieme in prima pagina e nella fascia, su telefono e
  // computer, nemmeno con la zona scelta nel gestionale o fissata nella Regia. Il resto della home (video,
  // cinema, rubriche in fondo) invece puo' ripetere le notizie gia' uscite sopra.
  const inPrimaPagina = new Set<string>([featured, hero1, hero2, consiglio, ...ultime, ...sidebarMini].filter(Boolean).map(a => a!.slug))
  // Prossimi eventi in Svizzera per il riquadro sopra «Ultime News» (telefono): qualcuno in piu',
  // il browser toglie quelli gia' passati dopo la build. Senza descrizione: non serve alla riga.
  const oggiBuild = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  // Quanti e quali si sceglie nella Regia del sito > Eventi in prima pagina (06.11.2026): prima quelli
  // fissati, nell'ordine scelto (qualsiasi paese e categoria), poi, se acceso, i prossimi automatici.
  const HE = homeEventi()
  let prossimiEventi: ReturnType<typeof tuttiEventi> = []
  try {
    // il browser toglie poi quelli gia' iniziati (orario dello spettacolo, ProssimiEventi)
    const futuri = tuttiEventi().filter(e => (e.date || '') >= oggiBuild)
    const fissati = HE.scelti.map(id => futuri.find(e => e.id === id)).filter(Boolean) as typeof futuri
    const gia = new Set(fissati.map(e => e.id))
    // automatici: solo concerti e spettacoli comici in Svizzera (Cirano, 25.10.2026)
    const auto = HE.automatici ? futuri.filter(e => !gia.has(e.id) && e.country === 'Svizzera' && (e.category === 'Concerto' || e.category === 'Spettacolo comico') && (e.date || '') >= oggiBuild) : []
    // qualcuno in piu' dei posti: il browser toglie quelli passati dopo la build
    prossimiEventi = HE.quanti > 0 ? [...fissati, ...auto].slice(0, HE.quanti + 6).map(e => ({ ...eventoInLingua(e, lang), description: null })) : []
  } catch { prossimiEventi = [] }
  const slimCard = (a: Articolo): CardRegione => {
    const { src, pos, posM, arM, pos43 } = fotoCard45(a)
    const f = src === a.image ? a.focus_image : a.focus_thumb
    return { id: a.id, slug: a.slug, title: titoloStretto(a), thumb: src, zoom: zoomPosto(a, 'regione'), intera: scalaIntera(a, 'regione'), category_name: a.category_name, pos, posM, arM, pos43, alza: a.card_alza ?? null, geo: coordArticolo(a.title, a.subtitle),
      // per il carosello su telefono: data e luogo citato (sulla foto)
      data: a.date ? dataEv(a.date, lang) : null, luogo: (() => { const l = luogoArticolo(a.title, a.subtitle); return l ? nomeCittaFiltro(l, lang) : null })(), fr: f && f.w && f.h ? Math.round(f.w / f.h * 100) / 100 : null }
  }
  // Prima le notizie locali degli ultimi 4 mesi; se non bastano a riempire la fascia
  // (zone con poche notizie, es. Svizzera italiana) si completa con quelle dell'ultimo anno,
  // altrimenti la fascia sparirebbe del tutto per chi abita in quella zona.
  // Mai notizie senza foto nella fascia (Cirano, 10.11.2026): la card restava un riquadro nero
  const haFoto = (a: Articolo) => !!fotoCard45(a).src
  const locali = (z: ZonaFascia) => {
    // tolte a mano nella Regia («Togli dalla fascia», 06.11.2026): slug italiano, qui nella lingua della pagina
    const tolte = new Set(z === 'italia' ? [] : esclusiRegione(z).flatMap(s => [s, lang === 'it' ? null : traduzioniDi(s)?.[lang]]).filter(Boolean) as string[])
    const scegli = (giorni: number) => (z === 'italia' ? articoliItalia(lang, 60, giorni) : articoliPerZona(lang, z, 60, giorni))
      .filter(a => !tolte.has(a.slug))
      // Eccezione per la zona (Cirano, 11.11.2026): le notizie col luogo della zona nel titolo (o la zona scelta nel
      // gestionale) escono nella fascia anche se sono gia' in prima pagina. Per le altre resta la regola del 06.11.2026:
      // mai una notizia gia' in prima pagina (vale per «Dall'Italia», per quelle che citano la zona solo nel testo e per
      // le generali di riempimento).
      .filter(a => z !== 'italia' || !inPrimaPagina.has(a.slug))
      .filter(haFoto)
    const recenti = scegli(120)
    // poi le notizie che citano la zona solo nel testo (es. un tour con una data a Lugano), 11.11.2026
    const citate = (giorni: number) => z === 'italia' ? [] : articoliCitanoZona(lang, z, 60, giorni)
      .filter(a => !tolte.has(a.slug)).filter(a => !inPrimaPagina.has(a.slug)).filter(haFoto)
    const visti = new Set(recenti.map(a => a.slug))
    // servono almeno 15 notizie per i tre giri della fascia (09.11.2026): se mancano si va indietro fino a sei
    // mesi (prima un anno: uscivano notizie di gennaio a novembre, Cirano 09.11.2026)
    const tutte = recenti.length >= Math.max(30, Q.regione * 6) ? recenti : [...recenti, ...scegli(180).filter(a => !visti.has(a.slug))]
    // Il triplo delle notizie da mostrare: con una posizione scelta dal lettore il componente
    // mette prima le piu' vicine (si vedono comunque solo Q.regione).
    // almeno 15: la fascia ruota a ogni visita pescando fra le ultime 15 (schermo largo) o 7 (telefono)
    // Notizie scelte nella Regia del sito (Dalla tua regione): fisse in testa, poi quelle in rotazione,
    // poi le automatiche. Si sceglie la versione italiana, qui si prende quella della lingua della pagina.
    const scelte = z === 'italia' ? [] : evidenzaRegione(z).map(e => {
      const slug = lang === 'it' ? e.slug : traduzioniDi(e.slug)?.[lang]
      const a = slug ? articoloBySlug(slug) : undefined
      // scelta a mano (Regia o editor): esce nella fascia anche se e' gia' in prima pagina (Cirano, 09.11.2026)
      return a && a.lang === lang && !a.scaduto && haFoto(a) ? { a, modo: e.modo } : null
    }).filter(Boolean) as { a: Articolo; modo: 'fissa' | 'rotazione' }[]
    const gia = new Set(scelte.map(x => x.a.slug))
    // Mix di notizie, non solo eventi (Cirano, 09.11.2026): un annuncio di evento entra solo se e' ancora
    // attuale (pubblicato da meno di EVENTO_GIORNI o con una data futura nel testo) e ogni gruppo di 5
    // della rotazione ha al massimo 2 eventi; il resto sono notizie delle altre rubriche, per data.
    const candidate = tutte.filter(a => !gia.has(a.slug) && (!eEvento(a) || eventoAttuale(a)))
    const quanteAuto = Math.max(15, Q.regione * 3)
    // Zona con poche notizie proprie (Svizzera francese, italiana): si completa con le notizie recenti di
    // tutto il sito (ultimi 2 mesi), stesse regole, cosi' la fascia non resta vuota ne' ferma.
    // Prima sempre quelle della zona, poi le generali.
    const auto = mixRegione(candidate.filter(a => !eEvento(a)), candidate.filter(eEvento), quanteAuto)
    if (auto.length < quanteAuto && z !== 'italia') {
      const giaC = new Set([...gia, ...auto.map(a => a.slug)])
      const cand2 = citate(180).filter(a => !giaC.has(a.slug) && (!eEvento(a) || eventoAttuale(a)))
      auto.push(...mixRegione(cand2.filter(a => !eEvento(a)), cand2.filter(eEvento), quanteAuto - auto.length))
    }
    // fin qui sono tutte notizie della zona: le generali di riempimento non girano mai al loro posto
    const nLocali = auto.length
    if (auto.length < quanteAuto && z !== 'italia') {
      const giaIn = new Set([...gia, ...auto.map(a => a.slug)])
      const limite = Date.now() - 60 * 86400000
      const generali = articoliHome(lang).filter(a => haFoto(a) && !giaIn.has(a.slug) && !tolte.has(a.slug) && !inPrimaPagina.has(a.slug)
        && !!a.date && new Date(a.date).getTime() >= limite && !/lettere|leserbriefe|courrier|readers/.test(a.category_slug || '')
        && (!eEvento(a) || eventoAttuale(a)))
      auto.push(...mixRegione(generali.filter(a => !eEvento(a)), generali.filter(eEvento), quanteAuto - auto.length))
    }
    return [
      ...scelte.map(x => ({ ...slimCard(x.a), evidenza: x.modo })),
      ...auto.map((a, i) => ({ ...slimCard(a), ...(i < nLocali ? { locale: true } : {}) })),
    ]
  }
  // Chi si collega dall'Italia non vede mai una zona svizzera: solo notizie sull'Italia, o niente.
  const perZona = { italiana: locali('italiana'), francese: locali('francese'), tedesca: locali('tedesca'), italia: locali('italia') } as Record<ZonaFascia, CardRegione[]>

  const video = videoHome(lang, { settimana: Q.videoSettimana, mese: Q.videoMese, altri: Q.video })
  // Rubriche in home: quelle scelte nel gestionale (in quell'ordine); se non
  // ne e' stata scelta nessuna, restano le tre con piu' articoli.
  const blocchi = blocchiHome()
  const scelte = rubricheHome(lang)
  const automatiche = categoriePrincipali(lang, 3)
  const sezioni = (scelte.length
    ? scelte.map(slug => automatiche.find(x => x.cat.slug === slug) ?? sezioneDaSlug(slug, lang)).filter(Boolean) as typeof automatiche
    : automatiche
  ).map(x => ({ ...x, articoli: x.articoli.filter(a => !a.scaduto) })) // niente appuntamenti gia' passati in home
  const cinemaArts = arts.filter(a => a.category_slug === CINEMA_SLUG[lang]).slice(0, Q.cinema)

  return (
    <div>
      {/* ===== Fascia «Dalla tua regione» (personalizzata lato browser) ===== */}
      <div className="pt-0 sm:pt-1.5">{/* telefono: niente spazio fra testata e fascia (Cirano, 05.11.2026) */}<DallaTuaRegione lang={lang} perZona={perZona} quante={Q.regione} /></div>

      {/* ===== Digest principale (disposizione «Orizzontale», Cirano 27.10.2026, simulazione
           https://claude.ai/artifact/1CBKrrL4nFPbV3gr8LQpzu). Da tablet in su: apertura a tutta
           larghezza (foto a sinistra, testo a destra), sotto «Ultime News» e «Altre notizie» in due
           colonne di righe uguali, accanto il banner verticale che resta fermo. Sul telefono resta la
           disposizione del 25.10.2026: apertura con il titolo sulla foto, prossimi eventi, Ultime
           News con la prima grande e le altre due per due, banner e colonna. ===== */}
      {/* Home senza linee grigie (Cirano, 02.11.2026, variante B https://claude.ai/artifact/6f2nossfn6diNTGsks2PuU):
          via la riga sotto «Dalla tua regione» e sotto la notizia principale, spazi in altezza piu' stretti,
          «Ultime News» in un riquadro color carta senza righe fra le notizie */}
      <div className="pt-0">
        <div className="container-tt">
          {featured && <LeadOrizzontale a={featured} />}

          {/* Telefono (Cirano, 25.10.2026): i prossimi due eventi in Svizzera, come nel calendario,
              prima di «Ultime News», poi il link a tutti gli eventi */}
          {prossimiEventi.length > 0 && (
            <div className="md:hidden mt-6">
              <ProssimiEventi eventi={prossimiEventi} lang={lang} href={eventiPathL(lang)} quanti={HE.quanti} />
            </div>
          )}

          {/* Telefono: Ultime News in card bianca, la prima notizia grande, le altre due per due (simulazione C del 25.10.2026) */}
          <div className="md:hidden mt-6 bg-card rounded-[18px] border border-line p-[18px] pb-2">
            <Link href={hrefUltime} className="hover:text-primary"><h2 className="font-sans font-extrabold text-[19px] tracking-[-.01em] text-ink mb-1">{t.ultime}</h2></Link>
            <div className="pt-2 pb-3">
              {ultime.slice(0, 1).map(a => {
                const m = fotoMini(a, 4 / 3)
                return (
                  <Link key={a.id} href={`/news/${a.slug}`} className="block group">
                    {m && (
                      <span className="block aspect-[4/3] rounded-[16px] overflow-hidden bg-line">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...imgProps(m.src, '92vw', [480, 640, 960])} alt={a.title} loading="lazy" className="w-full h-full object-cover" style={m.pos} />
                      </span>
                    )}
                    {a.category_name && <span className="block mt-3 font-sans font-bold text-[12px] tracking-[.12em] uppercase text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                    <span className="block mt-1 font-sans font-extrabold text-[21px] leading-[1.25] text-ink group-hover:text-primary transition-colors">{a.title}</span>
                  </Link>
                )
              })}
              <div className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-5">
                {ultime.slice(1).map(a => {
                  const m = fotoMini(a, 1)
                  return (
                    <Link key={a.id} href={`/news/${a.slug}`} className="flex min-w-0 flex-col group">
                      {m && (
                        <span className="block aspect-square rounded-[14px] overflow-hidden bg-line">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img {...imgProps(m.src, '46vw', [320, 480])} alt={a.title} loading="lazy" className="w-full h-full object-cover" style={m.pos} />
                        </span>
                      )}
                      {a.category_name && <span className="block mt-2.5 font-sans font-bold text-[11px] tracking-[.12em] uppercase text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                      <span className="block mt-1 font-sans font-bold text-[15.5px] leading-[1.28] text-ink line-clamp-4 group-hover:text-primary transition-colors">{titoloStretto(a)}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr_300px] gap-x-[36px] mt-6 md:mt-5">
            {/* Tablet e computer: due sezioni a due colonne, righe tutte uguali */}
            <div className="hidden md:block min-w-0">
              <SezioneRighe titolo={t.ultime} href={hrefUltime} tutte={t.tutteNotizie} articoli={ultimeD} grande lang={lang} />
              {altreD.length > 0 && <div className="mt-8"><SezioneRighe titolo={t.altre} articoli={altreD} /></div>}
            </div>

            {/* Banner verticale: sul computer accanto alle due sezioni e fermo mentre scorrono.
                Sul telefono in cima alla colonna, prima delle notizie della colonna (come prima). */}
            <aside className="flex flex-col">
              <div className="order-first lg:order-none mb-8 lg:mb-0 md:mt-8 lg:mt-0 lg:sticky lg:top-[calc(var(--hdr-h,72px)+8px)] w-full md:max-w-[300px] md:mx-auto lg:mx-0">
                <BannerSlot slot="home-sidebar" variant="sidebar" lang={lang} label="top" />
              </div>
              {/* Telefono: colonna notizie com'era (titolo a sinistra, miniatura 4:3 a destra) */}
              <div className="md:hidden divide-y divide-line">
                {sidebarMini.map(a => (
                  <Link key={a.id} href={`/news/${a.slug}`} className="flex items-start gap-3 py-3.5 first:pt-0 group">
                    <span className="min-w-0 flex-1">
                      {a.category_name && <span className="block font-sans font-bold text-[11px] tracking-[.1em] uppercase text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                      <h3 className="font-sans font-bold text-[15px] leading-[1.3] text-ink mt-1 group-hover:text-primary transition-colors">{titoloStretto(a)}</h3>
                    </span>
                    <span className="block shrink-0 w-[104px] h-[78px] rounded-[12px] overflow-hidden bg-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {(() => { const m = fotoMini(a, 4 / 3)!; return <img {...imgProps(m.src, '208px', [160, 320, 480])} alt={a.title} loading="lazy" className="w-full h-full object-cover" style={m.pos} /> })()}
                    </span>
                  </Link>
                ))}
              </div>
            </aside>
          </div>

          {consiglio && <ConsiglioHome a={consiglio} lang={lang} />}
        </div>
      </div>

      {/* ===== Banner orizzontale dopo il digest (section-32) ===== */}
      <section className="mt-10 bg-[rgb(var(--adfill))] py-8">
        <div className="container-tt">
          <BannerSlot slot="home-mid-1" variant="square" lang={lang} label="top" mezzaAltezza />
        </div>
      </section>

      {/* ===== Hero a tutto schermo #1 ===== */}
      {blocchi.heroEvidenza && hero1 && <FullscreenHero a={hero1} label={t.evidenza} lang={lang} />}

      {/* ===== Sezione scura: Video della settimana / Al cinema ===== */}
      {blocchi.sezioneVideo && (video.length > 0 || cinemaArts.length > 0) && (
        <section className="bg-night py-10">
          <div className="container-tt">
            <div className="grid lg:grid-cols-[.75fr_.6fr] gap-x-[54px] gap-y-10">
              {video.length > 0 && (
                <div>
                  <div className="bordered-title-white"><h2 className="bt-heading">{t.video}</h2></div>
                  <div className="space-y-8">
                    {video.map(a => (
                      <Link key={a.id} href={`/news/${a.slug}`} className="block relative group zoom-foto">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {a.video_poster
                          // fotogramma scelto nel gestionale per il nostro video (02.11.2026)
                          ? <img src={a.video_poster} alt={a.title} loading="lazy" className="w-full max-h-[420px] object-cover" style={a.video_pos_y != null ? { objectPosition: `50% ${a.video_pos_y}%` } : undefined} />
                          : <img {...imgProps(a.thumb || a.image!, '(min-width: 1024px) 50vw, 100vw', [480, 640, 960, 1200])} alt={a.title} loading="lazy" className="w-full max-h-[420px] object-cover" style={a.video_pos_y != null ? { objectPosition: `50% ${a.video_pos_y}%` } : posFoto(a, a.thumb || a.image, 1.67)} />}
                        <div className="scrim" />
                        {/* titolo e «Leggi l'articolo» sempre a sinistra, col tasto play (richiesta di Cirano) */}
                        {a.video_settimana && a.video_tipo && (
                          <span className="absolute top-4 left-4 z-10 rounded-full bg-primary px-3 py-1 font-sans text-[11.5px] font-bold uppercase tracking-[.1em] text-white">{ETICHETTA_VIDEO[lang][a.video_tipo]}</span>
                        )}
                        <div className="absolute bottom-0 left-0 p-6 z-10 flex items-center gap-4">
                          <span className="w-[60px] h-[60px] rounded-full bg-card flex items-center justify-center flex-none group-hover:scale-105 transition-transform">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#131313"><path d="M8 5v14l11-7z" /></svg>
                          </span>
                          <span className="block">
                            <span className="block font-cooper font-semibold text-white text-[18px] leading-6">{a.title}</span>
                            <span className="inline-block font-cooper font-semibold text-[14px] text-white underline underline-offset-4 decoration-1 mt-1.5">{leggiDi(a)}</span>
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {cinemaArts.length > 0 && (
                <div>
                  <div className="bordered-title-white"><h2 className="bt-heading">{t.cinema}</h2></div>
                  <div className="space-y-7">
                    {cinemaArts.map(a => (
                      <Link key={a.id} href={`/news/${a.slug}`} className="flex items-start gap-5 border-b border-white/15 pb-7 group">
                        {(a.cinema_cover || a.thumb || a.image) && (
                          <span className="w-[129px] h-[181px] flex-none block zoom-foto">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img {...imgProps(a.cinema_cover || a.thumb || a.image!, '(min-width: 1024px) 33vw, 100vw', [320, 480, 640, 960])} alt={a.title} loading="lazy" className="w-full h-full object-cover" />
                          </span>
                        )}
                        <div>
                          <span className="font-cooper font-bold text-[12px] tracking-[.1em] uppercase text-[#ff5a5a]">{a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')}</span>
                          <h3 className="font-cooper font-semibold text-white text-[17px] leading-[22px] mt-1 mb-2 group-hover:underline">{titoloStretto(a)}</h3>
                          <span className="inline-block font-cooper font-semibold text-[14px] text-white underline underline-offset-4 decoration-1">{t.scopri}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===== Banner dopo la sezione video ===== */}
      <section className="bg-[rgb(var(--adfill))] py-10 my-10">
        <div className="container-tt">
          <BannerSlot slot="home-mid-2" variant="square" lang={lang} label="top" ridotto />
        </div>
      </section>

      {/* ===== Background banner #2 a tutta larghezza (si rivela scrollando) ===== */}
      <BackgroundBanner slot="home-bg-2" />

      {/* ===== Sezioni per rubrica (Motori / Eventi e concerti / Turismo del sito storico) ===== */}
      {sezioni[0] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h2 className="bt-heading">{sezioni[0].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h2></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[0].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={conFotoPosto(a, 'card')} cover breve />)}
          </div>
        </section>
      )}

      {/* ===== Offerte di lavoro (bacheca /lavoro), solo se ce ne sono ===== */}
      <HomeLavoro lang={lang} />

      {sezioni[1] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h2 className="bt-heading">{sezioni[1].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h2></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[1].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={conFotoPosto(a, 'card')} cover breve />)}
          </div>
        </section>
      )}

      {/* ===== Hero a tutto schermo #2 ===== */}
      {blocchi.heroEvidenza && hero2 && <FullscreenHero a={hero2} label={t.evidenza} lang={lang} suChiaro />}

      {sezioni[2] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h2 className="bt-heading">{sezioni[2].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h2></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[2].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={conFotoPosto(a, 'card')} cover breve />)}
          </div>
        </section>
      )}

      {/* ===== Banner prima della newsletter =====
          il grigio arriva fino alla newsletter: prima restava una striscia bianca in mezzo (Cirano, 05.11.2026) */}
      <section className={`bg-[rgb(var(--adfill))] mt-10 pt-10 ${blocchi.newsletter ? 'pb-20' : 'pb-10 mb-10'}`}>
        <div className="container-tt">
          <BannerSlot slot="home-bottom" variant="square" lang={lang} label="top" piccolo />
        </div>
      </section>

      {/* ===== Newsletter (sezione scura come il sito storico) ===== */}
      {blocchi.newsletter && (
      /* Stesse misure di NewsletterSezione: sulle altre pagine il blocco è identico
         e due versioni diverse dello stesso modulo si notano subito. */
      <section className="bg-night py-14 sm:py-20">
        <div className="container-tt">
          <div className="max-w-[635px] mx-auto text-center">
            <h2 className="font-cooper font-bold text-white text-[30px] leading-9 sm:text-[48px] sm:leading-[55px] tracking-[-.02em] mb-3 sm:mb-4">{t.nlTitolo}</h2>
            <p className="font-sans font-light text-white/90 text-[17px] sm:text-[20px] leading-7 mb-7 sm:mb-10 max-w-[520px] mx-auto">{t.nlTesto}</p>
            <NewsletterForm lang={lang} posizione="nl_home" />
          </div>
        </div>
      </section>
      )}
    </div>
  )
}
