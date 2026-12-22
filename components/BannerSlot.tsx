'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import { eRobot } from '@/lib/robot'
import { contaImpressione } from '@/lib/banner-impressioni'
import { bannerSpazio } from '@/lib/banner-scelta'
import { usePathname } from 'next/navigation'
import { HOME_HREF, PUBBLICITA_HREF, langFromPath, type Lang } from '@/lib/i18n'
import { BANNER_SEGNAPOSTO, HOUSE_IN_PAUSA } from '@/lib/banner-placeholder'
import AdCode from '@/components/AdCode'
import BannerVeneziana from '@/components/BannerVeneziana'
import Link from '@/components/Link'
import { pescaBanner } from '@/lib/pesca-banner'
import { imgW } from '@/lib/img'
import { linkSegnaposto, nuovaSchedaSegnaposto, stessoArgomento } from '@/lib/banner-link'
import { luogoBanner, paginaBanner } from '@/lib/banner-luogo'
import { posizioneBanner } from '@/lib/residenza'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import { paginaSenzaPubblicita, senzaPubblicita, useCambioPagante } from '@/lib/pagante'
import { AltezzaBanner } from '@/components/SkyscraperSinistra'

// Misure naturali di un creativo (immagine o video), lette una volta per pagina: servono allo
// skyscraper sinistro per scegliere una campagna che ci sta intera (Cirano, 04.11.2026).
const misureMedia = new Map<string, Promise<{ w: number; h: number } | null>>()
function misuraMedia(src: string): Promise<{ w: number; h: number } | null> {
  if (!misureMedia.has(src)) misureMedia.set(src, new Promise(res => {
    const fine = (w: number, h: number) => res(w > 0 && h > 0 ? { w, h } : null)
    const scade = setTimeout(() => res(null), 2000)
    if (/\.(mp4|webm)(\?|$)/i.test(src)) {
      const v = document.createElement('video')
      v.preload = 'metadata'; v.muted = true
      v.onloadedmetadata = () => { clearTimeout(scade); fine(v.videoWidth, v.videoHeight) }
      v.onerror = () => { clearTimeout(scade); res(null) }
      v.src = src
    } else {
      const i = new Image()
      i.onload = () => { clearTimeout(scade); fine(i.naturalWidth, i.naturalHeight) }
      i.onerror = () => { clearTimeout(scade); res(null) }
      i.src = src
    }
  }))
  return misureMedia.get(src)!
}
// Formati alternativi della stessa creativita': per i video verticali delle campagne il server crea
// <nome>-1080x1080.mp4 (quadrato) e <nome>-1200x1000.mp4 (rettangolo), video intero con lo sfondo
// sfocato ai lati (~/bin/banner-formati.sh su Hostpoint). Dal piu' alto al piu' basso.
function formatiAlternativi(src: string): string[] {
  const m = src.match(/^(https:\/\/media\.tuttoitalia\.ch\/video\/pub\/cv-[^/?#]+?)\.mp4$/i)
  return m ? [`${m[1]}-1080x1080.mp4`, `${m[1]}-1200x1000.mp4`] : []
}
// Ci sta intero? Nello skyscraper il creativo prende tutta la larghezza dello spazio (globals.css, .sky-sinistra)
async function staIntero(src: string, largo: number, alto: number): Promise<boolean> {
  const m = await misuraMedia(src)
  return !!m && (m.h * largo) / m.w <= alto
}

// Video dei banner: devono partire da soli, senza che il lettore tocchi il tasto play
// (Cirano, 23.10.2026). Su iPhone React non scrive l'attributo `muted` nell'HTML e Safari
// allora rifiuta l'autoplay e mostra il grande tasto play. Qui il video è reso muto prima
// di caricare, si avvia quando entra nello schermo e, se il telefono blocca l'avvio
// (es. risparmio energetico), riparte al primo tocco o scorrimento in qualunque punto della pagina.
// Il tasto play di Safari è nascosto (globals.css, .video-banner).
// Su Safari (iPhone, iPad, Mac) il video si mostra SUBITO in un <img> (Cirano, 23.10.2026: «non parte
// all'apertura»): Safari fa girare gli MP4 dentro <img> come una GIF, da solo, muto, in loop, anche in
// risparmio energetico, che invece blocca ogni <video> automatico e mostra il tasto play. Gli altri browser
// usano il <video>, che parte da solo; se mai lo rifiutassero si passa comunque all'immagine.
// Solo l'app Safari: Chrome, Firefox, Edge su iPhone e i browser dentro Instagram, Facebook o Google
// non mostrano gli MP4 dentro <img> e lasciavano il riquadro vuoto (Cirano, 24.10.2026, Chrome su iPhone).
const ALTRO_BROWSER_IOS = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|LinkedInApp|Twitter/
const SAFARI = () => typeof navigator !== 'undefined' && !ALTRO_BROWSER_IOS.test(navigator.userAgent) && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (/Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)))
function VideoBanner({ src, className, style, onMisura }: { src: string; className: string; style?: React.CSSProperties; onMisura?: (w: number, h: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [comeImmagine, setComeImmagine] = useState(() => SAFARI())
  // l'immagine non si e' caricata (browser che non la supporta): si torna al video, una volta sola
  const [soloVideo, setSoloVideo] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v || comeImmagine) return
    v.muted = true
    v.defaultMuted = true
    v.setAttribute('muted', '')
    v.setAttribute('playsinline', '')
    v.setAttribute('webkit-playsinline', '')
    let rifiuti = 0
    const prova = () => {
      if (!v.paused) return
      v.play().catch(err => {
        // NotAllowedError ripetuto su Safari = autoplay vietato dal telefono: si passa all'immagine animata
        if (err?.name === 'NotAllowedError' && ++rifiuti >= 2 && !soloVideo) setComeImmagine(true)
      })
    }
    const eventi = ['touchstart', 'touchend', 'click', 'pointerdown', 'scroll', 'keydown'] as const
    const alPrimoGesto = () => { prova(); if (!v.paused) eventi.forEach(e => window.removeEventListener(e, alPrimoGesto)) }
    eventi.forEach(e => window.addEventListener(e, alPrimoGesto, { passive: true }))
    let io: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(voci => { for (const x of voci) if (x.isIntersecting) prova() }, { threshold: 0.1 })
      io.observe(v)
    }
    v.addEventListener('canplay', prova)
    prova()
    return () => {
      io?.disconnect()
      v.removeEventListener('canplay', prova)
      eventi.forEach(e => window.removeEventListener(e, alPrimoGesto))
    }
  }, [src, comeImmagine, soloVideo])
  const torna = () => { setSoloVideo(true); setComeImmagine(false) }
  // eslint-disable-next-line @next/next/no-img-element
  if (comeImmagine) return <img src={src} alt="" className={`video-banner ${className}`} style={style} onError={torna}
    onLoad={e => { const i = e.currentTarget; if (!i.naturalWidth) { torna(); return } if (onMisura) onMisura(i.naturalWidth, i.naturalHeight) }} />
  return (
    <video ref={ref} src={src} autoPlay muted loop playsInline preload="auto" disablePictureInPicture
      className={`video-banner ${className}`} style={style}
      onLoadedMetadata={onMisura ? e => { const v = e.currentTarget; if (v.videoWidth) onMisura(v.videoWidth, v.videoHeight) } : undefined} />
  )
}

// URL della piattaforma (my.tuttoitalia.ch) che serve i banner delle campagne.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Schermate automatiche delle campagne (gestionale, lib/schermate-campagne.ts, 27.10.2026): con
// ?foto=<id campagna> ogni spazio mostra solo i banner di quella campagna e nulla viene contato
// (niente impressioni, clic o pixel), cosi' le foto per il cliente non falsano le statistiche.
const UUID_FOTO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function fotoCampagna(): string | null {
  try { const v = new URLSearchParams(window.location.search).get('foto'); return v && UUID_FOTO.test(v) ? v : null } catch { return null }
}

// Forma restituita dall'ad-server (/api/pubblico/banner?action=getBanners&position=…):
// - banner interni (caricati dal cliente col suo login): { id, tipo:"immagine", imageUrl, clickUrl, cliente }
// - reti esterne (Google Ads/AdSense, TradeDoubler, GAM, affiliati): { id, tipo:"codice", codice }
//   dove "codice" è lo snippet HTML/JS della rete, reso da <AdCode>.
type Banner = {
  id: string
  tipo?: 'immagine' | 'codice'
  imageUrl?: string    // jpeg/gif/png o mp4/webm (tipo immagine)
  clickUrl?: string    // destinazione inserzionista (tipo immagine)
  cliente?: string
  codice?: string      // snippet della rete esterna (tipo codice)
  peso?: number        // quota di caricamenti in cui esce (rotazione), default 1
  pixel?: string       // pixel visualizzazioni del network affiliato (es. Tradedoubler), solo con consenso
}

export type BannerVariant = 'leaderboard' | 'square' | 'vertical' | 'sidebar'

const LABEL: Record<string, string> = {
  it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising',
}

// Dimensioni/limiti immagine per variante (come sul sito storico)
// Banner sempre NITIDI: mai piu' larghi della loro misura originale (w-auto: niente
// ingrandimenti sgranati), ma senza il vecchio tetto di altezza che li rimpiccioliva
// negli spazi stretti (colonna laterale, dentro l'articolo): li' riempiono la larghezza.
// Quadrati e verticali non superano l'80% dell'altezza dello schermo. Un solo file (img.php,
// mai ingrandito) e niente srcset: con srcset il browser perde la misura originale e la stira.
const MEDIA_CLASS: Record<BannerVariant, string> = {
  // Testata: l'immagine riempie lo spazio fisso LEADER_BOX senza deformarsi (vedi sotto).
  // Sul telefono prende sempre tutta la larghezza della cornice (altezza in proporzione).
  // Mai piu' grande dei suoi pixel (20.10.2026): prima sm:h-full allungava un 728x90 fino a
  // 160 px di altezza (quasi il doppio) e il banner usciva sfocato. Ora resta alla sua misura,
  // centrato; si rimpicciolisce solo se la cornice e' piu' stretta o piu' bassa.
  // 20.10.2026 (seconda correzione): `w-full` sul telefono stirava QUALSIASI creativo
  // alla larghezza della cornice, anche quelli piu' piccoli. Un 300x250 finito in uno
  // spazio leaderboard veniva portato a 380 px CSS, cioe' ingrandito, e si vedeva
  // impastato. Ora vale anche sul telefono la regola di tutti gli altri formati: mai
  // oltre i propri pixel, al massimo rimpicciolito per stare nella cornice.
  // sul telefono riempie la cornice in larghezza (richiesta di Cirano, 21.10.2026); da sm come prima
  // max-sm:[aspect-ratio]: sul telefono l'immagine ha gia' la sua altezza mentre si carica (--lb-img, vedi arStile)
  leaderboard: 'ad-creativo block w-full sm:w-auto max-w-[calc(100%*min(1,var(--ad-sw,1)))] h-auto max-h-full object-contain mx-auto max-sm:[aspect-ratio:var(--lb-img)]',
  square: 'ad-creativo block w-auto h-auto max-w-[calc(100%*min(1,var(--ad-sw,1)))] max-h-[calc(80vh*var(--ad-sh,1))] mx-auto',
  // Banner SOTTO l'articolo (slot "articolo-banner", l'unico che usa "vertical"): rimpicciolito
  // su richiesta di Cirano (02.11.2026). La creativita' verticale (es. caffeonline) riempiva
  // quasi tutto lo schermo (80vh). Prima ridotto del 50% (40vh / 50% larghezza), poi ingrandito
  // del 10%: ora al massimo 44vh di altezza e, per le creativita' orizzontali, il 55% della
  // larghezza. Le verticali restano legate all'altezza, quindi la larghezza cala da sola
  // mantenendo la proporzione.
  vertical: 'ad-creativo block w-auto h-auto max-w-[min(100%,calc(55%*var(--ad-sw,1)))] max-h-[calc(44vh*var(--ad-sh,1))] mx-auto',
  // Colonna laterale: il banner si adatta alla colonna ma non supera la sua misura
  // originale (ingrandito si sfocava); i formati "story" molto alti non superano il
  // 70% dell'altezza dello schermo.
  sidebar: 'ad-creativo block w-auto max-w-[calc(100%*min(1,var(--ad-sw,1)))] h-auto max-h-[calc(70vh*var(--ad-sh,1))] object-contain mx-auto',
}

// Spazio FISSO del banner in testata. Prima l'altezza dipendeva dal creativo: il segnaposto
// (1400x160) veniva sostituito dalla campagna (es. 1000x220) o arrivava tardi, e tutta la
// pagina saltava giu' (Cumulative Layout Shift 0,81 su PageSpeed mobile, 10.10.2026).
// Ora lo spazio e' riservato da subito con la stessa misura per segnaposto, campagna,
// codice delle reti e house banner. Telefono 1000:220, il formato piu' alto: un 1000x220
// riempie la cornice da lato a lato, un 1400x160 resta largo quanto la cornice con un po' di
// grigio sopra e sotto (prima con 1000:160 il 1000x220 restava stretto in mezzo, 10.10.2026).
// Da 640 px in su alto 160 px.
// Sul telefono pero' un banner largo (1400x160) restava in mezzo a una fascia grigia alta
// quasi il doppio del creativo (14.10.2026): ora la cornice prende la proporzione del banner
// mostrato (--lb-ar), letta dal nome del file (…-1400x160.webp, nota gia' al primo render,
// quindi nessuno spostamento) o, se il nome non la dice, dall'immagine appena caricata.
// Finche' non si conosce resta 1000:220.
// Da tablet in su alta 160 px; un Billboard (970x250, proporzione sotto 4,2:1) ha bisogno di 250 px,
// altrimenti usciva rimpicciolito: l'altezza la dice --lb-h (20.10.2026).
// Sul telefono l'altezza la da' il banner stesso (niente spazio vuoto sopra e sotto, Cirano 21.10.2026)
const LEADER_BOX = 'w-full max-w-[1400px] sm:h-[var(--lb-h,160px)] sm:w-[min(100%,var(--lb-w,100%))] flex items-center justify-center overflow-hidden'
// Con la proporzione del creativo nota, l'altezza segue la larghezza: su uno schermo piu' stretto
// del banner la cornice si abbassa con lui, senza fascia vuota sopra e sotto (Cirano, 28.10.2026)
const LEADER_BOX_AR = 'w-full max-w-[1400px] sm:aspect-[var(--lb-ar)] sm:max-h-[var(--lb-h,160px)] sm:w-[min(100%,var(--lb-w,100%))] flex items-start justify-center overflow-hidden'

// Proporzione "L/A" dal nome del file del creativo (es. banner-1400x160.webp), se c'e'.
function proporzioneDaNome(src?: string | null): string | null {
  const m = src?.match(/(\d{3,4})x(\d{2,4})(?=[^/]*$)/)
  return m ? `${m[1]}/${m[2]}` : null
}

// Gli slot del sito e le posizioni vendibili del gestionale sono nati con due
// vocabolari diversi ("home-mid-1" qui, "home_middle" in banner-inventory.ts della
// piattaforma) e non combaciavano su nessun nome: l'ad-server rispondeva sempre
// vuoto e ogni spazio mostrava il house banner. Qui si traduce, senza toccare
// l'inventario commerciale, che resta la fonte di verità di cosa si vende.
//
// Ogni slot ha una sua posizione a listino: un banner venduto per una posizione
// non finisce anche in pagine che il cliente non ha comprato. Gli spazi aggiunti il
// 21.10.2026 (testa e testo dell'articolo, Continua, calendario per città, pagina tag,
// Ultime notizie, Chiedi) sono posizioni «soloAssegnati» nel gestionale: non entrano nella
// rotazione automatica delle campagne, ci esce solo chi compra proprio quello spazio
// (assegnato dalla Mappa banner o dall'editor della campagna). Senza campagna: segnaposto.
// Gli inserti dentro il testo (articolo-inline-1, -2...) sono tutti la stessa posizione.
const POSIZIONE_GESTIONALE: Record<string, string> = {
  'top-leaderboard': 'home_leaderboard',
  'home-sidebar': 'home_skyscraper',
  'home-mid-1': 'home_middle',
  'home-mid-2': 'home_manifesto',
  'home-bottom': 'home_bottom',
  'rubrica-top': 'rubrica_square_front',
  'rubrica-mid': 'rubrica_square_middle',
  'rubrica-elenco': 'rubrica_square_bottom',
  'articolo-banner': 'articolo_leaderboard',
  'articolo-sidebar': 'articolo_bottom_news',
  // Scheda evento, colonna destra: posizione a listino "Pagina evento · Sidebar evento" (20.10.2026)
  'evento-sidebar': 'evento_sidebar',
  // Rubrica Eventi: altri spazi nel mosaico dell'elenco, stessa posizione venduta "Square elenco".
  // Non ripetono mai la campagna gia' mostrata nella pagina (vedi prop "unico").
  'rubrica-elenco-2': 'rubrica_square_bottom',
  'rubrica-elenco-3': 'rubrica_square_bottom',
  'rubrica-elenco-4': 'rubrica_square_bottom',
  // Articolo: leaderboard sotto la foto e fascia fra i blocchi di «Continua con la lettura»
  'articolo-top': 'articolo_top',
  'articolo-continua': 'articolo_continua',
  // Calendario per città, categoria e paese
  'eventi-hub': 'eventi_hub',
  // Pagina tag (e speciali): colonna a destra e fascia a metà elenco
  'tag-top': 'tag_top',
  'tag-mid': 'tag_mid',
  // Ultime notizie e Chiedi a TuttoItalia
  'ultime-mid': 'ultime_mid',
  'chiedi-bottom': 'chiedi_bottom',
}

// Posizione a listino dello slot (gli inserti nel testo hanno un numero che cambia per articolo).
function posizioneDi(slot: string): string {
  // Primo inserto nel testo: articolo_inline. Secondo e terzo (articoli lunghi): articolo_inline_2,
  // uno spazio a se' nella Mappa banner del gestionale (23.10.2026)
  if (slot === 'articolo-inline-1') return 'articolo_inline'
  if (/^articolo-inline-\d+$/.test(slot)) return 'articolo_inline_2'
  return POSIZIONE_GESTIONALE[slot] ?? slot
}

// Base e altezza scelte nella Mappa banner per ogni spazio (Cirano, 12.11.2026): percentuali rispetto
// alla misura di partenza, applicate come --ad-sw / --ad-sh ai limiti del creativo (che resta in proporzione).
type Misura = { l: number; a: number }
let misurePromessa: Promise<Record<string, Misura> | null> | null = null
// null = misure non lette (errore o tempo scaduto): la testata tiene quella della build
function leggiMisure(): Promise<Record<string, Misura> | null> {
  if (!misurePromessa && eRobot()) misurePromessa = Promise.resolve(null)
  if (!misurePromessa) misurePromessa = Promise.race([
    fetch(`${ADMIN}/api/pubblico/banner?action=misure`).then(r => (r.ok ? r.json() : null)).then(d => (d?.misure && typeof d.misure === 'object' ? d.misure : null)).catch(() => null),
    new Promise<null>(res => setTimeout(() => res(null), 2000)),
  ])
  return misurePromessa
}
// Chiave dello spazio nella Mappa banner: gli inserti nel testo dal secondo in poi sono un solo spazio
function chiaveMisura(slot: string): string {
  if (slot === 'articolo-inline-1') return 'articolo-inline'
  if (/^articolo-inline-\d+$/.test(slot)) return 'articolo-inline-2'
  return slot
}

// Campagne gia' mostrate nella pagina corrente (si azzera cambiando pagina). Dal 02.11.2026 vale per
// TUTTI gli spazi (Cirano: «due volte lo stesso banner non va bene»): lo stesso inserzionista non esce
// in due spazi della stessa pagina, nemmeno con due creativi diversi (leaderboard e quadrato). Si
// riconosce da id, cliente e sito di destinazione. Unica eccezione: il secondo inserto nel testo
// quando l'ad-server chiede di ripetere il primo (opzione venduta «Lo stesso banner del primo inserto»).
const mostrate: { pagina: string; ids: Set<string> } = { pagina: '', ids: new Set() }
function chiaviBanner(b: Banner): string[] {
  const k = ['id:' + b.id]
  const cli = (b.cliente || '').trim().toLowerCase()
  if (cli) k.push('cli:' + cli)
  try { if (b.clickUrl) k.push('sito:' + new URL(b.clickUrl).hostname.replace(/^www\./, '')) } catch { /* link non valido */ }
  if (b.imageUrl) k.push('img:' + b.imageUrl)
  return k
}
const giaMostrato = (b: Banner) => chiaviBanner(b).some(k => mostrate.ids.has(k))
// Stessa creativita' gia' uscita nella pagina: mai due volte, nemmeno come ripiego. Si guarda l'immagine:
// tutte le grafiche di una campagna in rotazione hanno lo stesso id, e prima bastava una sua grafica in
// un altro spazio per scartarle tutte, lasciando vuoto il banner TOP (13.11.2026). L'id vale solo senza immagine.
const stessaCreativita = (b: Banner) => b.imageUrl ? mostrate.ids.has('img:' + b.imageUrl) : mostrate.ids.has('id:' + b.id)
const segnaMostrato = (b: Banner) => chiaviBanner(b).forEach(k => mostrate.ids.add(k))
// Banner uscito nel primo inserto del testo: il secondo lo ripete (ripeti dall'ad-server, opzione
// «Lo stesso banner del primo inserto») oppure lo evita (2 banner diversi nello stesso articolo).
const primoInline: { pagina: string; banner: Banner | null } = { pagina: '', banner: null }

// Spazio pubblicitario: chiede alla piattaforma un banner per lo slot indicato.
// Se non c'è una campagna attiva mostra un "house banner" così lo spazio resta visibile.
export default function BannerSlot({
  slot,
  variant = 'square',
  lang: langProp,
  label = 'bottom',
  className = '',
  lazy = false,
  unico = false,
  mezzaAltezza = false,
  ridotto = false,
  piccolo = false,
  nienteHouse = false,
  riserva = null,
  misuraRiserva = null,
  misureNote,
}: {
  slot: string
  variant?: BannerVariant
  lang?: string
  /** 'lato': scritta piccola a destra del banner, in basso (banner TOP sopra la testata) */
  label?: 'top' | 'bottom' | 'none' | 'lato'
  className?: string
  /** riquadro distinto attorno all'inserto (come "WERBUNG" di 20min): usa nei banner dentro l'articolo */
  boxed?: boolean
  /** chiede il banner solo quando lo spazio e' vicino allo schermo: per gli spazi in fondo a pagine lunghe */
  lazy?: boolean
  /** non serve piu': dal 02.11.2026 nessuno spazio ripete un inserzionista gia' mostrato nella pagina */
  unico?: boolean
  /** da tablet in su il creativo non supera il 40% dell'altezza dello schermo invece dell'80%:
   *  i manifesti verticali negli spazi larghi della home erano alti quasi quanto lo schermo */
  mezzaAltezza?: boolean
  /** da tablet in su il creativo e' piu' piccolo del 30% (larghezza al 70%, altezza 56% dello schermo
   *  invece dell'80%): i quadrati grandi della home occupavano tutta la schermata (Cirano, 27.10.2026) */
  ridotto?: boolean
  /** ancora del 20% piu' piccolo di «ridotto», anche sul telefono: quadrato prima della newsletter
   *  in home (Cirano, 05.11.2026). Altezza 45% dello schermo e larghezza 56% da tablet in su. */
  piccolo?: boolean
  /** niente house banner "La tua pubblicità qui": se non c'è campagna né segnaposto lo spazio resta
   *  vuoto. Si usa nella sidebar dell'articolo, così il verde non copre gli "Articoli correlati" (Cirano, 03.11.2026) */
  nienteHouse?: boolean
  /** solo testata: misura del creativo piu' probabile, letta a ogni build (scripts/banner-riserva.mjs).
   *  Lo spazio nasce gia' con quella misura, invisibile, e la pagina non scende quando arriva il banner
   *  (Core Web Vitals, CLS sopra 0,1 su 1.778 URL, 30.11.2026). null: nessuna campagna, spazio a zero. */
  riserva?: { w: number; h: number } | null
  /** solo testata: base e altezza della Mappa banner lette alla build, valide finche' non arrivano quelle vive */
  misuraRiserva?: Misura | null
  /** solo testata: proporzione dei creativi senza misura nel nome del file, lette alla build ("L/A") */
  misureNote?: Record<string, string>
}) {
  const [banner, setBanner] = useState<Banner | null>(null)
  // L'ad-server ha dato una risposta vera (anche vuota)? Fino ad allora la testata tiene lo spazio riservato,
  // anche per tutta la pagina se non risponde affatto.
  const [risposta, setRisposta] = useState(false)
  // L'ad-server ha risposto? Finche' non risponde lo spazio resta vuoto (invisibile): prima si
  // vedeva per un attimo il segnaposto (es. Afterhours) e poi la campagna vera (Cirano, 23.10.2026).
  // Se l'ad-server non risponde entro 2,5 secondi esce il segnaposto.
  const [deciso, setDeciso] = useState(false)
  const cambioPagante = useCambioPagante()
  // proporzione misurata sull'immagine caricata (solo leaderboard, quando il nome del file non la dice)
  const [misurata, setMisurata] = useState<{ src: string; ar: string } | null>(null)
  const [vicino, setVicino] = useState(!lazy)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  // pagina per cui lo spazio ha chiesto il banner (gli spazi del layout restano montati fra una pagina e l'altra)
  const paginaFetch = useRef(pathname)
  // se non viene passata la lingua, la deriva dal percorso (componente montato una sola volta)
  const lang = langProp || langFromPath(pathname || '/')
  // Dentro lo skyscraper sinistro: altezza disponibile per il creativo (0 = ancora da misurare).
  // Si aspetta la misura prima di chiedere il banner, poi si sceglie una campagna che ci sta intera.
  const altezzaMax = useContext(AltezzaBanner)
  const altezzaRef = useRef(altezzaMax)
  altezzaRef.current = altezzaMax
  const pronto = altezzaMax === undefined || altezzaMax > 0
  const [phAdatto, setPhAdatto] = useState<string | null>(null)
  // misura scelta nella Mappa banner (undefined = non ancora letta)
  const [misura, setMisura] = useState<Misura | null | undefined>(undefined)
  useEffect(() => {
    let vivo = true
    leggiMisure().then(t => { if (vivo) setMisura(t ? (t[chiaveMisura(slot)] || null) : (misuraRiserva ?? null)) })
    return () => { vivo = false }
  }, [slot])
  // finche' la misura viva non e' letta vale quella della build (testata), cosi' la pagina nasce gia' con la cornice giusta
  const misuraUsata = misura === undefined ? misuraRiserva : misura
  const sw = misuraUsata ? Math.max(0.3, Math.min(3, (Number(misuraUsata.l) || 100) / 100)) : 1
  const sh = misuraUsata ? Math.max(0.3, Math.min(3, (Number(misuraUsata.a) || 100) / 100)) : 1

  // Segnaposto: finché non c'è una campagna vera dal gestionale, lo spazio mostra
  // un creativo reale (dai banner caricati). Scelta DETERMINISTICA dallo slot, così
  // il render server e client coincidono (niente flash né mismatch d'idratazione)
  // e ogni spazio ha sempre lo stesso banner.
  // Mai il segnaposto dello stesso evento della pagina (regola in lib/banner-link.ts).
  const pool = (BANNER_SEGNAPOSTO[variant === 'sidebar' ? 'vertical' : variant] || []).filter(src => !stessoArgomento(pathname, src))
  const placeholder = pool.length
    ? pool[Math.abs([...slot].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % pool.length]
    : null

  // lazy: la richiesta parte quando lo spazio e' a meno di ~900 px dallo schermo, cosi' gli spazi
  // piu' in alto scelgono per primi e quelli in fondo non consumano richieste se non si scende.
  useEffect(() => {
    if (!lazy || vicino || !ref.current) return
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { setVicino(true); io.disconnect() }
    }, { rootMargin: '900px 0px' })
    // Spazio ancora alto 0 px (testa dell'articolo dentro BannerAgganciato, che ritaglia): l'osservatore non
    // lo vedeva mai e la richiesta non partiva. Si osserva il contenitore (Cirano, 12.12.2026).
    const el = ref.current
    io.observe(el.offsetHeight > 0 || !el.parentElement ? el : el.parentElement)
    return () => io.disconnect()
  }, [lazy, vicino])

  useEffect(() => {
    if (!vicino || !pronto) return
    if (senzaPubblicita()) { setRisposta(true); return }   // membership a pagamento: nessuna richiesta all'ad-server
    let alive = true
    const posizione = posizioneDi(slot)
    // Cambiando pagina (spazi del layout come la testata, che restano montati) il banner
    // della pagina precedente si toglie: quello giusto lo dice l'ad-server per la pagina nuova.
    if (paginaFetch.current !== pathname) { paginaFetch.current = pathname; setBanner(null); setDeciso(false); setRisposta(false) }
    const scadenza = setTimeout(() => { if (alive) setDeciso(true) }, 2500)
    // &pagina=: targeting per pagina e banner fissi decisi nel gestionale (Mappa banner)
    bannerSpazio(posizione, pathname, fotoCampagna())
      .then(senzaTrattinoDeep) // niente trattino lungo nei testi dei banner
      .then(async (arr: Banner[] | null) => {
        if (!alive) return
        setDeciso(true)
        // Risposta vera, anche vuota: lo spazio riservato lascia il posto al banner o, senza campagne, si chiude.
        // null = ne' istantanea ne' ad-server hanno risposto: lo spazio resta (chiuderlo sposterebbe la pagina).
        if (Array.isArray(arr)) setRisposta(true)
        if (!Array.isArray(arr) || arr.length === 0) return
        // Rotazione a ogni caricamento, secondo la quota (peso) di ogni campagna;
        // se non esce nessuna campagna resta il banner di riempimento.
        if (mostrate.pagina !== pathname) { mostrate.pagina = pathname || ''; mostrate.ids.clear() }
        // Mai una campagna sullo stesso evento della pagina (regola in lib/banner-link.ts).
        const adatti = arr.filter(x => !stessoArgomento(pathname, x.imageUrl, x.clickUrl, x.cliente))
        const primo = primoInline.pagina === pathname ? primoInline.banner : null
        // stesso banner del primo inserto nel testo, se l'ad-server dice di ripeterlo (venduto cosi')
        if (posizione === 'articolo_inline_2' && primo && adatti.every(x => (x as { ripeti?: boolean }).ripeti)) {
          const uguale = adatti.find(x => x.imageUrl === primo.imageUrl) || primo
          setBanner(uguale); return
        }
        let liberi = adatti.filter(x => !giaMostrato(x))
        // Ripiego (Cirano, 04.11.2026): se lo spazio ha solo campagne di inserzionisti gia' usciti nella
        // pagina (es. CaffeOnline in testa all'articolo e nella fascia dopo i commenti), invece del
        // segnaposto esce una loro creativita' diversa. La stessa immagine non si ripete mai.
        if (liberi.length === 0) liberi = adatti.filter(x => !stessaCreativita(x))
        // Se resta solo una creativita' gia' uscita (es. Pathe' in testata e in testa all'articolo) esce lo stesso:
        // la scelta della Mappa banner vince, meglio due volte che lo spazio vuoto (Cirano, 12.12.2026).
        if (liberi.length === 0) liberi = adatti
        if (liberi.length === 0) return
        // Quote riproporzionate (Cirano, 22.11.2026, rubrica Eventi): le campagne gia' uscite in un altro spazio
        // della pagina si scartano, ma la quota che lasciano va alle campagne rimaste, non al segnaposto.
        // Il segnaposto prende solo la quota che l'ad-server lascia libera (somma dei pesi sotto 1).
        {
          const peso = (x: Banner) => (typeof x.peso === 'number' ? Math.max(0, x.peso) : 1)
          const occupata = Math.min(1, adatti.reduce((t, x) => t + peso(x), 0))
          const rimasta = liberi.reduce((t, x) => t + peso(x), 0)
          if (rimasta > 0 && rimasta < occupata) liberi = liberi.map(x => ({ ...x, peso: peso(x) * occupata / rimasta }))
        }
        if (posizione === 'articolo_inline_2' && primo) {
          // altrimenti un banner diverso dal primo, se ce n'e' un altro
          const diversi = liberi.filter(x => x.imageUrl !== primo.imageUrl)
          if (diversi.length) {
            const tot = diversi.reduce((t, x) => t + (typeof x.peso === 'number' ? x.peso : 1), 0)
            liberi = tot > 0 ? diversi.map(x => ({ ...x, peso: (typeof x.peso === 'number' ? x.peso : 1) / tot })) : diversi
          }
        }
        // Skyscraper sinistro: solo le campagne che stanno intere nello spazio sotto il box evento
        // (un 300x600 se c'e' posto, altrimenti un quadrato o un rettangolo). Se non ce n'e' nessuna
        // si tiene la scelta normale: il creativo si rimpicciolisce (--ad-hmax), mai tagliato.
        const alto = altezzaRef.current
        if (alto) {
          const largo = ref.current?.offsetWidth || 300
          // per ogni campagna la prima versione che ci sta intera: l'originale, poi quadrato e rettangolo.
          // Se nessuna ci sta, quella che rimpicciolita resta piu' grande: a 235 px liberi il rettangolo
          // ridotto (282x235) si legge, il verticale ridotto (132x235) no.
          const adattate = await Promise.all(liberi.map(async x => {
            if (x.tipo === 'codice' || !x.imageUrl) return null
            let meglio: { b: Banner; area: number } | null = null
            for (const src of [x.imageUrl, ...formatiAlternativi(x.imageUrl)]) {
              const m = await misuraMedia(src)
              if (!m) continue
              const b = src === x.imageUrl ? x : { ...x, imageUrl: src }
              if ((m.h * largo) / m.w <= alto) return { b, intero: true }
              const k = Math.min(largo / m.w, alto / m.h)
              if (!meglio || m.w * m.h * k * k > meglio.area) meglio = { b, area: m.w * m.h * k * k }
            }
            return meglio ? { b: meglio.b, intero: false } : null
          }))
          if (!alive) return
          const interi = adattate.filter(x => x?.intero).map(x => x!.b)
          const ridotti = adattate.filter(x => x && !x.intero).map(x => x!.b)
          if (interi.length) liberi = interi
          else if (ridotti.length) liberi = ridotti
        }
        // La quota libera (pesi sotto 1) serve al segnaposto. Se lo spazio non ne ha (es. banner TOP con le
        // campagne di Afterhours a 0,25 dopo che Brignano e' uscito in un altro spazio) si sceglie sempre fra
        // le campagne rimaste, in proporzione: prima una volta su due la fascia in alto restava vuota (13.11.2026).
        const totPesi = liberi.reduce((t, x) => t + (typeof x.peso === 'number' ? Math.max(0, x.peso) : 1), 0)
        const b = pescaBanner(liberi) ?? (!placeholder && totPesi > 0
          ? pescaBanner(liberi.map(x => ({ ...x, peso: (typeof x.peso === 'number' ? Math.max(0, x.peso) : 1) / totPesi })))
          : null)
        if (b) {
          segnaMostrato(b); setBanner(b)
          if (slot === 'articolo-inline-1') { primoInline.pagina = pathname || ''; primoInline.banner = b }
        }
      })
      .catch(() => { if (alive) setDeciso(true) })
    return () => { alive = false; clearTimeout(scadenza) }
  }, [slot, vicino, pathname, pronto, cambioPagante])

  // Segnaposto nello skyscraper sinistro: se quello di base non ci sta intero se ne cerca uno che
  // ci stia fra i verticali e i quadrati.
  useEffect(() => {
    if (!altezzaMax || banner || !placeholder) return
    let vivo = true
    const largo = ref.current?.offsetWidth || 300
    ;(async () => {
      if (await staIntero(placeholder, largo, altezzaMax)) { if (vivo) setPhAdatto(null); return }
      const altri = [...new Set([...pool, ...(BANNER_SEGNAPOSTO.square || [])])].filter(src => src !== placeholder && !stessoArgomento(pathname, src))
      for (const src of altri) {
        if (await staIntero(src, largo, altezzaMax)) { if (vivo) setPhAdatto(src); return }
      }
    })()
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [altezzaMax, banner, placeholder, pathname])

  // impression quando entra in viewport (GET ?action=impression&id=)
  useEffect(() => {
    if (!banner || !ref.current) return
    if (fotoCampagna()) return // schermate automatiche: non si conta niente
    const el = ref.current
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        contaImpressione(banner.id)
        // Pixel del network affiliato: e' un cookie di terzi, quindi parte SOLO se il
        // lettore ha accettato la pubblicita' (localStorage['consenso'] = 'si').
        if (banner.pixel) {
          let ok = false
          try { ok = localStorage.getItem('consenso') === 'si' } catch { /* modalita' privata */ }
          if (ok) { const im = new Image(1, 1); im.src = banner.pixel }
        }
        io.disconnect()
      }
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [banner])

  const adLabel = <div className="ad-label">{LABEL[lang] || LABEL.it}</div>

  let content: React.ReactNode
  // Spazio lasciato vuoto: con nienteHouse, quando non c'è campagna né segnaposto non si mostra il
  // banner house "La tua pubblicità qui" (Cirano, 03.11.2026).
  let niente = false
  // Destinazione del clic per i banner immagine: la porta TUTTA la cornice
  // (bordo, fondo grigio e scritta "Pubblicità"), non solo l'immagine.
  let clic: { href: string; esterno: boolean } | null = null
  const mediaClass = piccolo ? MEDIA_CLASS[variant].replace('max-w-[calc(100%*min(1,var(--ad-sw,1)))] max-h-[calc(80vh*var(--ad-sh,1))]', 'max-w-[min(100%,calc(80%*var(--ad-sw,1)))] max-h-[calc(64vh*var(--ad-sh,1))] md:max-h-[calc(45vh*var(--ad-sh,1))] md:max-w-[min(100%,calc(56%*var(--ad-sw,1)))]')
    : mezzaAltezza ? MEDIA_CLASS[variant].replace('max-h-[calc(80vh*var(--ad-sh,1))]', 'max-h-[calc(80vh*var(--ad-sh,1))] md:max-h-[calc(40vh*var(--ad-sh,1))]')
    : ridotto ? MEDIA_CLASS[variant].replace('max-h-[calc(80vh*var(--ad-sh,1))]', 'max-h-[calc(80vh*var(--ad-sh,1))] md:max-h-[calc(56vh*var(--ad-sh,1))] md:max-w-[min(100%,calc(70%*var(--ad-sw,1)))]')
    : MEDIA_CLASS[variant]
  // Testata in attesa della campagna: lo spazio ha gia' la misura del banner piu' probabile (prop riserva)
  const inRiserva = variant === 'leaderboard' && !!riserva && !banner && !risposta
  // Proporzione della cornice in testata: quella del creativo mostrato (vedi LEADER_BOX)
  let arLeader: string | null = null
  if (variant === 'leaderboard') {
    const mostrato = banner?.tipo === 'codice' ? null : banner?.imageUrl || (!banner ? placeholder : null)
    arLeader = inRiserva ? `${riserva!.w}/${riserva!.h}`
      : proporzioneDaNome(mostrato) || (mostrato && misurata?.src === mostrato ? misurata.ar : null)
        // creativo senza misura nel nome: quella letta alla build; se manca, lo spazio riservato finche' non si misura
        || (mostrato && misureNote?.[mostrato]) || (mostrato && riserva ? `${riserva.w}/${riserva.h}` : null)
  }
  // Sul telefono l'immagine della testata ha gia' la sua altezza mentre si carica (poi vale quella del file).
  // Solo sul telefono: da computer la cornice ha gia' la sua misura e l'immagine vuota mostrerebbe la cornice nera.
  const arStile = arLeader ? { ['--lb-img' as string]: `auto ${arLeader}` } as React.CSSProperties : undefined
  if (inRiserva) {
    // Spazio vuoto e invisibile con la stessa cornice del banner: sul telefono alto come il creativo a tutta larghezza
    content = <div className={mediaClass} style={{ aspectRatio: arLeader! }} />
  } else if (banner && banner.tipo === 'codice' && banner.codice) {
    // Rete esterna (Google Ads/AdSense, TradeDoubler, Google Ad Manager, affiliati):
    // lo snippet della rete viene reso ed eseguito. Impression/click li conta la
    // rete stessa; niente wrapper link nostro.
    content = <AdCode html={banner.codice} />
  } else if (banner && banner.imageUrl) {
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(banner.imageUrl)
    const src = banner.imageUrl
    const media = isVideo
      ? <VideoBanner src={src} className={mediaClass} style={arStile}
          onMisura={variant === 'leaderboard' ? (w, h) => setMisurata({ src, ar: `${w}/${h}` }) : undefined} />
      // eslint-disable-next-line @next/next/no-img-element
      // File originale, senza passare dal ridimensionatore: la conversione in WebP con perdita
      // impasta testo e bordi netti dei banner (le foto invece ci guadagnano)
      : <img src={src} alt={banner.cliente || 'Pubblicità'} loading={variant === 'leaderboard' ? 'eager' : 'lazy'} className={mediaClass} style={arStile}
          onLoad={variant === 'leaderboard' ? e => { const i = e.currentTarget; if (i.naturalWidth) setMisurata({ src, ar: `${i.naturalWidth}/${i.naturalHeight}` }) } : undefined} />
    // Il link va all'inserzionista (clickUrl); il click viene contato con un beacon
    // separato (?action=click&id=): l'endpoint conta e basta, non redirige.
    content = media
    if (banner.clickUrl) clic = { href: banner.clickUrl, esterno: true }
  } else if (placeholder) {
    // Segnaposto: creativo reale al posto del box "la tua pubblicità qui".
    const ph = phAdatto || placeholder
    const phClass = mediaClass
    // Il riempimento porta alla landing page dell'evento (lib/banner-link.ts)
    const img = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={ph} alt={LABEL[lang] || LABEL.it} loading={variant === 'leaderboard' ? 'eager' : 'lazy'} className={phClass} style={arStile} />
    )
    const href = linkSegnaposto(ph)
    content = img
    if (href) clic = { href, esterno: nuovaSchedaSegnaposto(ph) }
  } else if (nienteHouse || HOUSE_IN_PAUSA) {
    // Niente house banner qui: lo spazio resta vuoto, così il verde "La tua pubblicità qui" non
    // copre gli "Articoli correlati" nella sidebar (Cirano, 03.11.2026).
    niente = true
  } else {
    // House banner: lo spazio resta visibile e promuove la pubblicità sul portale.
    // Dal 02.11.2026 e' il banner animato "Veneziana" (components/BannerVeneziana.tsx); il riquadro
    // ha sempre un'altezza propria perche' le misure interne seguono lo spazio (container query).
    const boxClass =
      variant === 'leaderboard' ? 'w-full aspect-[3/2] sm:aspect-auto sm:h-full' :
      variant === 'vertical' ? 'w-full max-w-[340px] aspect-[3/4]' :
      variant === 'sidebar' ? 'w-full max-w-[420px] aspect-square' :
      'w-full max-w-[500px] aspect-[6/5]'
    content = <BannerVeneziana lang={lang} href={PUBBLICITA_HREF[lang as Lang] ?? PUBBLICITA_HREF.it} className={boxClass} />
  }

  // Spazio vuoto (nienteHouse senza campagna né segnaposto): nessun riquadro, nessuna scritta,
  // nessuna altezza. Gli effetti (richiesta all'ad-server) sono già partiti sopra: se arriva una
  // campagna il componente si ridisegna e la mostra.
  if (niente) return <div ref={ref} data-banner-slot={slot} data-banner-variant={variant} data-banner-tipo="vuoto" className="w-full" aria-hidden />

  // Cornice "pubblicità": i creativi a sfondo bianco (es. Formazione Dipendenti)
  // si confondevano con i contenuti del sito. Ogni banner immagine (campagna o
  // segnaposto) ha quindi una cornice nera sottile e sopra la scritta "Pubblicità":
  // si vede subito che è pubblicità. Vale anche per il leaderboard in testata.
  const incorniciato = !!(banner?.imageUrl || (!banner && placeholder) || inRiserva)
  // Stile 20 Minuten (22.10.2026): niente piu' riquadro grigio con bordo spesso. La scritta sta
  // sopra fra due filetti lunghi quanto lo spazio e il creativo ha solo una cornice nera sottile
  // (.ad-creativo, globals.css). Lo spazio prende tutta la larghezza e il creativo sta al centro
  // di una fascia grigio chiaro (.ad-fondo), visibile ai lati quando il banner e' piu' stretto.
  // Sul telefono la fascia ha anche un margine di 12 px, cosi' il grigio si vede sempre (Cirano).
  // "boxed" resta accettato dalle pagine ma non disegna piu' un riquadro.
  const boxClass = ''
  const fascia = incorniciato ? (label === 'lato' ? ' ad-fondo px-3 pb-1 sm:p-0' : ' ad-fondo p-3 sm:p-0') : ''

  // Misure della cornice in testata dalla proporzione arLeader (sopra): la stessa per il banner e per lo
  // spazio riservato, cosi' quando arriva la campagna la cornice non cambia.
  let leaderStyle: React.CSSProperties | undefined
  if (arLeader) {
    const ar = arLeader
    const [w, h] = ar.split('/').map(Number)
    // 970x250 = 3,9; i 1000x220 (4,5) restano a 160. Mai piu' alta del banner stesso: un Leaderboard
    // 728x90 sta in una fascia alta 90, non 160 con il grigio sopra e sotto (Cirano, 23.10.2026)
    const tetto = w && h && w / h < 4.2 ? 250 : 160
    const alto = `${Math.round((h && h < tetto ? h : tetto) * sh)}px`
    // larghezza del creativo a quell'altezza: la cornice si stringe attorno al banner (21.10.2026)
    const largo = w && h ? `${Math.round(parseInt(alto) * w / h)}px` : '100%'
    leaderStyle = { ['--lb-ar' as string]: ar, ['--lb-h' as string]: alto, ['--lb-w' as string]: largo } as React.CSSProperties
  }

  const interno = (
    <>
      {/* Scritta sempre SOPRA il banner, come su 20 Minuten ("bottom" compreso) */}
      {label !== 'none' && label !== 'lato' && <div className="mb-2.5">{adLabel}</div>}
      {label === 'lato' ? (
        // Banner TOP: niente filetto sopra. La scritta sta SOTTO il banner, nell'angolo a destra,
        // cosi' il banner resta centrato sullo schermo (Cirano, 28.10.2026). Da computer (03.11.2026) la scritta
        // sta FUORI dal banner, alla sua destra in basso, e il banner resta centrato; sul telefono e fino a 1439 px resta sotto: fra 1280 e 1420 px fuori dal banner usciva dalla finestra (barra orizzontale, Cirano 30.11.2026).
        <div className={`flex justify-center${fascia}`}>
          <div className="relative flex flex-col items-end gap-0.5 min-[1440px]:gap-0 min-w-0 w-full max-w-[1400px] sm:w-[min(100%,var(--lb-w,100%))]" style={leaderStyle}>
            {variant === 'leaderboard' ? <div className={`${leaderStyle?.['--lb-ar' as keyof React.CSSProperties] ? LEADER_BOX_AR : LEADER_BOX} min-w-0`} style={leaderStyle}>{content}</div> : content}
            <span className="ad-lato min-[1440px]:absolute min-[1440px]:left-full min-[1440px]:bottom-0 min-[1440px]:ml-2">{LABEL[lang] || LABEL.it}</span>
          </div>
        </div>
      ) : (
        <div className={`flex justify-center${fascia}`}>{variant === 'leaderboard' ? <div className={leaderStyle?.['--lb-ar' as keyof React.CSSProperties] ? LEADER_BOX_AR : LEADER_BOX} style={leaderStyle}>{content}</div> : content}</div>
      )}
    </>
  )
  // Con una destinazione, la cornice intera e' il link: si clicca ovunque nel riquadro.
  let box: React.ReactNode = <div className={boxClass}>{interno}</div>
  if (clic && clic.esterno) {
    box = (
      <a href={clic.href} target="_blank" rel="noopener noreferrer sponsored"
        onClick={() => { if (banner && !fotoCampagna()) fetch(`${ADMIN}/api/pubblico/banner?action=click&id=${banner.id}`, { keepalive: true }).catch(() => {}) }}
        className={`block cursor-pointer ${boxClass}`}>
        {interno}
      </a>
    )
  } else if (clic) {
    box = <Link href={clic.href} className={`block cursor-pointer ${boxClass}`}>{interno}</Link>
  }

  if (paginaSenzaPubblicita(pathname)) return null
  return (
    <div ref={ref} data-banner-slot={slot} data-banner-variant={variant} data-banner-tipo={inRiserva ? 'riserva' : banner?.tipo === 'codice' ? 'codice' : banner?.imageUrl ? 'campagna' : placeholder ? 'segnaposto' : 'vuoto'} className={`w-full ${className}`}
      style={altezzaMax || misuraUsata ? {
        ...(altezzaMax ? { ['--ad-hmax' as string]: `${altezzaMax}px` } : {}),
        ...(misuraUsata ? { ['--ad-sw' as string]: String(sw), ['--ad-sh' as string]: String(sh) } : {}),
      } as React.CSSProperties : undefined}>
      {/* in attesa dell'ad-server (e della misura dello spazio): lo spazio c'e' ma non si vede niente */}
      {inRiserva || (!banner && !deciso) || misura === undefined ? <div style={{ visibility: 'hidden' }} aria-hidden="true">{box}</div> : box}
    </div>
  )
}
