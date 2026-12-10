import Link from '@/components/Link'
import ProssimiConcerti from '@/components/ProssimiConcerti'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { titoloStretto, avvisaSimili, invitoMembro } from '@/lib/impostazioni' // titoli brevi anche negli articoli correlati (Cirano, 28.10.2026)
import { type BoxCtaDati, tuttiArticoli, articoloBySlug, correlati, fmtData, tagConPagina, tutteTag, LEGGI, leggiDi, eLettera, TESTI_LETTERA, UI, traduzioniDi, autoreSlug, autoreBySlug } from '@/lib/content'
import { tagVisibili } from '@/lib/tag'
import { posizioneVerticale, stileFoto, stileFotoCentrata } from '@/lib/foto-focus'
import PulsantiApertura from '@/components/articolo/PulsantiApertura'
import AzioniArticolo from '@/components/articolo/AzioniArticolo'
import InvitoArticolo from '@/components/membership/InvitoArticolo'
import { tagArtistaCitta } from '@/lib/tag-artista'
import BannerSlot from '@/components/BannerSlot'
import type { Lang } from '@/lib/i18n'
import BackgroundBanner from '@/components/BackgroundBanner'
import ProgressBar from '@/components/ProgressBar'
import MeinungConta from '@/components/MeinungConta'
import Commenti from '@/components/Commenti'
import CaroselloArtista from '@/components/CaroselloArtista'
import { storieArtista } from '@/lib/storie-artista'
import Galleria from '@/components/Galleria'
import BannerAgganciato from '@/components/BannerAgganciato'
import ContinuaLettura from '@/components/ContinuaLettura'
import { fotoNitida, fotoCard, conFotoPosto, posManuale, conZoom } from '@/lib/foto-card'
import SalvaArticolo, { SagomaSalva } from '@/components/SalvaArticolo'
import SkyscraperSinistra from '@/components/SkyscraperSinistra'
import AvvisaSimili from '@/components/AvvisaSimili'
import { slugTag } from '@/lib/tag-norm'
import BoxCta, { BoxEventiMulti } from '@/components/BoxCta'
import { eventiDellArticolo } from '@/lib/box-auto'
import { eventiConArchivio } from '@/lib/eventi'
import LangMark from '@/components/LangMark'
import BricioleRubrica from '@/components/BricioleRubrica'
import VideoVerticali from '@/components/VideoVerticali'
import { postoVideo } from '@/lib/video-posto'
import { imgProps, imgCorpo, imgW } from '@/lib/img'
import { ORG_ID, schemaVideo, ldJson } from '@/lib/schema'
import { competenzeAutore } from '@/lib/autori-competenze'
import type { ReactNode } from 'react'
import LinkBreve from '@/components/LinkBreve'
import { galleriaArticolo, altGalleriaCollegata } from '@/lib/foto'
import FirmaFotografi from '@/components/fotografi/FirmaFotografi'
import { altFoto, fuocoFoto } from '@/lib/foto-meta'
import { linkBreveSito } from '@/lib/link-breve-sito'
import VideoFacebook from '@/components/VideoFacebook'
import VideoIncorporato from '@/components/VideoIncorporato'
import { isFacebook } from '@/lib/video-facebook'
import { nomeCitta } from '@/lib/eventi-i18n'
import { conBottoneMaps } from '@/lib/indirizzi-maps'
import ContoPrevendita from '@/components/ContoPrevendita' // conto alla rovescia della prevendita (10.12.2026)
import { dateACalendario, type EventoRiquadro } from '@/lib/date-calendario' // specchietto date a calendario (Cirano, 13.11.2026)

// Inserisce spazi banner DENTRO l'articolo spezzando il testo sui paragrafi
// (come 20min). Conta il TESTO letto, non solo i paragrafi (un titoletto + un
// paragrafo corto non bastano a separare due banner):
//   - primo banner dopo almeno 4 paragrafi e ~900 caratteri di testo;
//   - il secondo solo dopo altri 6 paragrafi e ~1800 caratteri dal primo;
//   - mai un banner se dopo restano meno di 2 paragrafi (niente banner in coda).
// Se il testo e' corto non mette banner interni.
const PRIMO = { paragrafi: 4, caratteri: 900 }
const SUCCESSIVI = { paragrafi: 6, caratteri: 1800 }
const MAX_BANNER_CORPO = 2
const testoDi = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().length

// Mai un banner attaccato a una foto (o video/embed) del testo: tra i due ci vuole sempre
// del testo (15.10.2026). Una figura con didascalia conta come un blocco solo; "attaccato"
// = meno di 40 caratteri di testo fra la foto e il punto in cui andrebbe il banner.
const MEDIA = /<(img|picture|video|iframe|embed|object)\b/gi
const ATTACCO = 40
const senzaFigure = (h: string) => h.replace(/<figure\b[\s\S]*?<\/figure>/gi, '<img>')
function finisceConMedia(h: string) {
  const t = senzaFigure(h)
  let fine = -1
  for (const m of t.matchAll(MEDIA)) fine = m.index! + m[0].length
  return fine >= 0 && testoDi(t.slice(fine).replace(/^[^>]*>/, '')) < ATTACCO
}
function iniziaConMedia(h: string) {
  const t = senzaFigure(h)
  const m = t.match(new RegExp(MEDIA.source, 'i'))
  return !!m && testoDi(t.slice(0, m.index)) < ATTACCO
}

// Titoli del testo in ordine per Google e lettori di schermo: il titolo dell'articolo e'
// l'h1, quindi nel testo si parte da h2 e non si salta mai un livello (un h4 subito dopo
// un h2 diventa h3). L'aspetto resta quello scelto in redazione: data-stile="h4" ha in
// globals.css lo stesso stile dell'h4.
function ordinaTitoli(html: string) {
  let prec = 1          // livello dell'ultimo titolo (1 = titolo dell'articolo)
  let aperto = 0        // livello nuovo del titolo aperto, per chiuderlo uguale
  return html.replace(/<(\/?)h([1-6])(?=[\s>])([^>]*)>/gi, (_m, chiusa: string, l: string, resto: string) => {
    const orig = Number(l)
    if (chiusa) { const n = aperto || orig; aperto = 0; return `</h${n}>` }
    const nuovo = Math.max(2, Math.min(orig, prec + 1))
    prec = nuovo; aperto = nuovo
    return nuovo === orig ? `<h${orig}${resto}>` : `<h${nuovo} data-stile="h${orig}"${resto}>`
  })
}

// Video nel testo senza copertina (Cirano, 23.11.2026): prima del play si vedeva un riquadro nero.
// Si mette il fotogramma che il gestionale salva per ogni video (media.tuttoitalia.ch/video/poster/<id>.jpg).
function conPoster(html: string) {
  return html.replace(/<video(?![^>]*\sposter=)([^>]*)>(\s*<source[^>]*\ssrc="https:\/\/media\.tuttoitalia\.ch\/video\/pub\/([A-Za-z0-9_-]+)\.)/g,
    (_m, attr: string, resto: string, id: string) => `<video${attr} poster="https://media.tuttoitalia.ch/video/poster/${id}.jpg">${resto}`)
}

// Video .mov caricati dal gestionale (spesso HEVC dall'iPhone): Chrome e Firefox su Windows non li
// riproducono e il play non parte (Cirano, 03.11.2026). Prima si offre la copia H.264
// video/pub/<id>.mp4 accanto all'originale; se non c'e' il browser passa da solo al .mov, senza
// il type «video/quicktime» che Chrome rifiuta in partenza.
function movConMp4(html: string) {
  return conPoster(html).replace(/<source([^>]*?)\ssrc="(https:\/\/media\.tuttoitalia\.ch\/video\/pub\/[A-Za-z0-9_-]+)\.mov"([^>]*)>/g,
    (_m, prima: string, base: string, dopo: string) => {
      const resto = `${prima}${dopo}`.replace(/\stype="video\/quicktime"/g, '')
      return `<source src="${base}.mp4" type="video/mp4"><source${resto} src="${base}.mov">`
    })
}

// Stessa regola per i video in cima e in apertura (a.video): prima la copia MP4, poi il .mov.
// La copia la crea il server ogni 10 minuti (media-hostpoint/mov-in-mp4.sh).
function fontiVideo(url: string) {
  const m = url.match(/^(https:\/\/media\.tuttoitalia\.ch\/video\/pub\/[A-Za-z0-9_-]+)\.mov$/i)
  if (!m) return <source src={url} />
  return <><source src={`${m[1]}.mp4`} type="video/mp4" /><source src={url} /></>
}

// Link scritti senza https:// («www.ticketcorner.ch/...»): il browser li legge come indirizzi relativi,
// /news/www.ticketcorner.ch/..., e Google li trovava in 404 (Search Console, 30.11.2026). Stessa regola
// delle schede evento (components/eventi/SchedaEvento.tsx, declassaH1).
const linkConProtocollo = (html: string) => html.replace(/href=(["'])www\./gi, 'href=$1https://www.')

function corpoConBanner(htmlOriginale: string, lang: string, eventiRiquadro: EventoRiquadro[] = []) {
  // foto del testo ridimensionate per lo schermo (lib/img.ts)
  const html = conBottoneMaps(dateACalendario(movConMp4(imgCorpo(ordinaTitoli(linkConProtocollo(htmlOriginale)))), lang, eventiRiquadro), lang)
  const pezzi = html.split('</p>')
  if (pezzi.length < 6) {
    return <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
  }
  const totParagrafi = pezzi.length - 1
  const out: ReactNode[] = []
  let buf = ''
  let par = 0, car = 0, messi = 0, invito = false
  pezzi.forEach((p, i) => {
    const chiuso = i < pezzi.length - 1
    buf += p + (chiuso ? '</p>' : '')
    if (!chiuso) return
    par++; car += testoDi(p)
    const soglia = messi === 0 ? PRIMO : SUCCESSIVI
    const restano = totParagrafi - (i + 1)
    // Se prima o dopo c'e' una foto, il banner slitta al primo punto libero fra due testi.
    const vicinoFoto = finisceConMedia(p) || iniziaConMedia(pezzi[i + 1] || '')
    if (messi < MAX_BANNER_CORPO && par >= soglia.paragrafi && car >= soglia.caratteri && restano >= 2 && !vicinoFoto) {
      out.push(<div key={'t' + i} className="article-body" dangerouslySetInnerHTML={{ __html: buf }} />)
      out.push(
        // Inserto centrato: il CREATIVO e' l'80% della colonna sul telefono, il 40% da tablet e il 48%
        // su desktop (misure del 15 e 19.10.2026). Lo spazio invece prende tutta la colonna, cosi'
        // scritta "Pubblicita'" e fascia grigia corrono da un bordo all'altro come su 20 Minuten
        // e il grigio si vede ai lati del banner (22.10.2026).
        <div key={'b' + i} className="my-16 w-full [&_.ad-creativo]:max-w-[80%] sm:[&_.ad-creativo]:max-w-[40%] lg:[&_.ad-creativo]:max-w-[48%]">
          <BannerSlot slot={`articolo-inline-${messi + 1}`} variant="square" lang={lang} label="top" boxed />
        </div>,
      )
      buf = ''; par = 0; car = 0; messi++
    } else if (!invito && messi > 0 && i + 1 >= totParagrafi / 2 && par >= 2 && restano >= 2 && !vicinoFoto) {
      // invito alla membership una volta, oltre metà articolo e lontano dai banner (components/membership/InvitoArticolo)
      out.push(<div key={'t' + i} className="article-body" dangerouslySetInnerHTML={{ __html: buf }} />)
      // riquadro «Ti piace questo articolo?» solo se acceso in Regia (Cirano, 09.12.2026)
      if (invitoMembro()) out.push(<InvitoArticolo key="invito-membro" lang={lang as Lang} />)
      buf = ''; par = 0; car = 0; invito = true
    }
  })
  if (buf.trim()) out.push(<div key="fine" className="article-body" dangerouslySetInnerHTML={{ __html: buf }} />)
  // testo troppo corto per metterlo in mezzo: l'invito va in fondo
  if (!invito && messi > 0 && invitoMembro()) out.push(<InvitoArticolo key="invito-membro" lang={lang as Lang} />)
  return <>{out}</>
}

// Proporzione standard della foto hero (larghezza / altezza).
const HERO_STANDARD_RATIO = 2.89


// etichetta del riquadro «In breve» sotto il sottotitolo
const IN_BREVE = { it: 'In breve', de: 'Das Wichtigste in Kürze', fr: 'En bref', en: 'In brief' }

export function generateStaticParams() {
  // Pubblicazione veloce (pubblica-articolo.yml): SOLO_ARTICOLI=slug1,slug2 costruisce solo
  // quegli articoli e le loro traduzioni invece di tutti (circa 6.000 pagine).
  const solo = (process.env.SOLO_ARTICOLI || '').split(',').map(s => s.trim()).filter(Boolean)
  if (solo.length) {
    const scelti = new Set<string>()
    for (const s of solo) {
      scelti.add(s)
      for (const t of Object.values(traduzioniDi(s) || {})) if (t) scelti.add(t)
    }
    const trovati = tuttiArticoli().filter(a => scelti.has(a.slug))
    if (trovati.length) return trovati.map(a => ({ slug: a.slug }))
  }
  return tuttiArticoli().map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = articoloBySlug(slug)
  if (!a) return { title: 'Articolo' }
  // Titolo e descrizione SEO scelti nel gestionale (web_articoli.seo_title/seo_description):
  // vanno nel <title>, og:title, twitter:title e nella meta description. Se mancano, si
  // torna al titolo e al sottotitolo come prima. L'h1 visibile resta sempre il titolo.
  const titolo = a.seo_title?.trim() || a.title
  const desc = (a.seo_description?.trim() || a.subtitle || '').slice(0, 160)
  const locale = ({ it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' } as Record<string, string>)[a.lang] || 'it_CH'
  // Anteprima nei link condivisi (WhatsApp, Facebook, X): la copertina, cioe' la foto che
  // l'articolo ha in prima pagina; se manca, la foto grande (come fa la home).
  const fotoSocial = a.thumb || a.image
  return {
    title: titolo,
    description: desc,
    // Le lettere dei lettori non si presentano come articoli: og:type website, niente sezione/data da articolo
    openGraph: eLettera(a) ? {
      title: titolo, description: desc, images: fotoSocial ? [fotoSocial] : [], type: 'website', locale,
    } : {
      title: titolo, description: desc, images: fotoSocial ? [fotoSocial] : [], type: 'article',
      locale,
      ...(a.date ? { publishedTime: a.date } : {}),
      ...((a as { modified?: string | null }).modified ? { modifiedTime: (a as { modified?: string | null }).modified! } : {}),
      ...(a.category_name ? { section: a.category_name.replace(/\s*\([^)]*\)\s*$/, '') } : {}),
      ...(a.tags?.length ? { tags: a.tags.slice(0, 10).map(t => t.name) } : {}),
    },
    twitter: { card: 'summary_large_image', title: titolo, description: desc, images: fotoSocial ? [fotoSocial] : [] },
    alternates: {
      canonical: `https://www.tuttoitalia.ch/news/${a.slug}`,
      // hreflang: lo stesso articolo nelle altre lingue (content/traduzioni.json)
      ...(() => {
        const tr = traduzioniDi(a.slug)
        if (!tr || !Object.keys(tr).length) return {}
        const tutte: Record<string, string> = { [a.lang]: a.slug, ...tr }
        const HL: Record<string, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }
        const languages: Record<string, string> = {}
        for (const [l, s] of Object.entries(tutte)) if (s && HL[l]) languages[HL[l]] = `https://www.tuttoitalia.ch/news/${s}`
        languages['x-default'] = `https://www.tuttoitalia.ch/news/${tutte.it || a.slug}`
        return { languages }
      })(),
    },
    // Anteprima grande in Google (risultati, Discover): senza, Google tende a
    // usare miniature piccole e a volte pesca la foto di un altro articolo.
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  }
}

const SCRITTO_DA: Record<string, string> = {
  it: 'Scritto da', de: 'Veröffentlicht von', fr: 'Écrit par', en: 'Written by',
}
const CORRELATI_T: Record<string, string> = {
  it: 'Articoli correlati', de: 'Zum Thema passende Artikel', fr: 'Articles connexes', en: 'Related articles',
}
const CONTINUA: Record<string, string> = {
  it: 'Continua con la lettura', de: 'Weiterlesen', fr: 'Continuez la lecture', en: 'Continue reading',
}
// "In collaborazione con <cliente>" sugli articoli a pagamento (campo del gestionale)
const MIN_BREVE: Record<string, string> = { it: 'min', de: 'Min.', fr: 'min', en: 'min' }
const MIN_LETTURA: Record<string, string> = { it: 'min di lettura', de: 'Min. Lesezeit', fr: 'min de lecture', en: 'min read' }
const IN_COLLABORAZIONE: Record<string, string> = { it: 'In collaborazione con', de: 'In Zusammenarbeit mit', fr: 'En collaboration avec', en: 'In collaboration with' }
const TAG_T: Record<string, string> = { it: 'Argomenti', de: 'Themen', fr: 'Sujets', en: 'Topics' }
// sopra il nome dell'autore sul telefono (Cirano, 14.11.2026), non per la redazione ne' per le lettere dei lettori
const INVIATO: Record<string, string> = { it: 'Il nostro inviato', de: 'Unser Reporter', fr: 'Notre envoyé', en: 'Our correspondent' }

function iniziali(nome: string): string {
  return nome.split(/\s+/).map(p => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
}

// Box preso dall'articolo italiano finche' la traduzione non ha il suo (lo crea il gestionale alla
// prossima pubblicazione, tradotto): intanto si traducono almeno le parole fisse piu' comuni.
function boxTradottoBase(b: BoxCtaDati, lang: string): BoxCtaDati {
  if (lang === 'it') return b
  const P: Record<string, { biglietti: string; acquista: string; da: string }> = {
    de: { biglietti: 'Tickets', acquista: 'Jetzt kaufen', da: 'ab' }, fr: { biglietti: 'Billets', acquista: 'Acheter', da: 'dès' }, en: { biglietti: 'Tickets', acquista: 'Buy now', da: 'from' },
  }
  const p = P[lang]
  if (!p) return b
  return {
    ...b,
    titolo: b.titolo && /^biglietti$/i.test(b.titolo.trim()) ? p.biglietti : b.titolo,
    bottone: b.bottone && /^acquista$/i.test(b.bottone.trim()) ? p.acquista : b.bottone,
    prezzo: b.prezzo ? b.prezzo.replace(/^da\s+/i, `${p.da} `) : b.prezzo,
  }
}

export default async function ArticoloPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = articoloBySlug(slug)
  if (!a) notFound()
  const rel = correlati(a, 5)
  const lettera = eLettera(a)
  const tl = TESTI_LETTERA[a.lang]
  const autore = a.author?.replace(/\s*\([^)]*\)\s*$/, '') || 'Redazione'
  // Link alla pagina del giornalista (/team/<slug>) se ha un profilo: così la
  // firma dell'articolo diventa cliccabile e porta a tutti i suoi articoli.
  const slugAutore = autoreSlug(a.author)
  const profilo = slugAutore && !lettera ? autoreBySlug(slugAutore) : undefined
  // pagina del giornalista nella lingua dell'articolo (/de/team/…, /fr/team/…)
  const autoreUrl = profilo ? `${a.lang === 'it' ? '' : '/' + a.lang}/team/${profilo.slug}` : null
  // Volto di chi firma (se ha un profilo con foto), altrimenti le iniziali
  const avatar = (px: number, testo: string) => profilo?.picture
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={imgW(profilo.picture, px * 2)} alt={autore} width={px} height={px} loading="lazy" className="rounded-full object-cover bg-line flex-none" style={{ width: px, height: px }} />
    : <span className={`rounded-full bg-line flex items-center justify-center font-cooper font-bold ${testo} text-night flex-none`} style={{ width: px, height: px }}>{iniziali(autore)}</span>
  const shareUrl = `https://www.tuttoitalia.ch/news/${a.slug}`
  // box evento: quello scelto nel gestionale, altrimenti gli eventi del calendario di cui l'articolo parla.
  // «Nessuno» nel gestionale (tipo 'nessuno') spegne anche il box automatico.
  // Le traduzioni senza box proprio usano quello dell'articolo italiano: il box automatico
  // riconosce gli eventi solo nel testo italiano ("Zurigo", "5 aprile"), non in "Zurich", "April 5th".
  const sorellaIt = !a.box_cta && a.lang !== 'it' ? articoloBySlug(traduzioniDi(a.slug)?.it || '') : undefined
  const fonteBox = sorellaIt || a
  // scaduto: «Visibile fino al» passato (o data del prodotto passata) = niente box. Il sito si
  // ricostruisce ogni notte, quindi sparisce al massimo il giorno dopo.
  const oggiBox = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  const bc = fonteBox.box_cta
  const scaduto = !!bc && bc.tipo === 'prodotto' && ((!!bc.fino_al && bc.fino_al < oggiBox) || (!bc.fino_al && !!bc.data && bc.data < oggiBox))
  const boxScelto = bc && bc.tipo !== 'nessuno' && !scaduto
    ? (sorellaIt ? boxTradottoBase(bc, a.lang) : bc)
    : null
  const evAuto = fonteBox.box_cta ? [] : eventiDellArticolo(fonteBox)
  // piu' date collegate nel gestionale (eventi_ids): quelle non ancora passate, in ordine di data
  // sotto la firma escono i prossimi concerti: li' niente linea sopra (Cirano, 18.11.2026)
  const concertiSotto = evAuto.length > 0 || (a.tags || []).some(tg => /concert|konzert/i.test(tg.slug))
  const evScelti = boxScelto?.tipo === 'evento' && (boxScelto.eventi_ids?.length ?? 0) > 1
    ? (() => {
        const ids = new Set(boxScelto.eventi_ids)
        return eventiConArchivio().filter(e => ids.has(e.id) && !e.passato && !!e.date && e.date >= oggiBox)
          .sort((x, y) => (x.date || '').localeCompare(y.date || ''))
      })()
    : []
  // altri articoli e servizi fotografici sullo stesso artista (carosello sotto l'articolo)
  const artista = lettera ? null : storieArtista(a)
  const t = UI[a.lang]
  const conPagina = tagConPagina()
  // Tag: 4-6 visibili sotto l'articolo, TUTTI nei dati strutturati (keywords)
  const contaTag = new Map(tutteTag().map(tg => [tg.slug, tg.count]))
  const tagAC = tagArtistaCitta(a).map(t => ({ slug: t.slug, name: t.name }))
  const tagMostrati = tagVisibili(a.tags || [], slug => contaTag.get(slug) ?? 0, tagAC)
  const keywordsLd = [...new Set([...tagArtistaCitta(a).map(t => t.name), ...(a.tags || []).map(tg => tg.name.trim())].filter(Boolean))]

  // Dimensione della foto hero (da content/foto-layout.json → a.foto_size).
  // Classi LETTERALI: servono a Tailwind per generarle in fase di build.
  const heroAltezza =
    a.foto_size === 'bassa' ? 'max-h-[380px]' :
    a.foto_size === 'media' ? 'max-h-[560px]' :
    a.foto_size === 'alta' ? 'max-h-[760px]' :
    a.foto_size === 'contenuta' ? 'max-h-[720px]' :
    'max-h-[850px]'
  const heroContenuta = a.foto_size === 'contenuta' && a.foto_altezza == null
  // il video esce una volta sola, nel posto scelto (lib/video-posto.ts, 02.11.2026)
  const doveVideo = a.video ? postoVideo(a.video_dove, a.video, a.body) : 'nessuno'
  // Apertura sul telefono (Cirano, 06.11.2026, simulazione «Articolo premium» versione B): foto alta e scura
  // con rubrica, titolo, sottotitolo e i bottoni Leggi / Foto / Video; sotto, l'articolo su fondo bianco
  // (di notte resta il tema scuro del sito). Da 640 px in su la pagina resta quella di sempre.
  // Non per le lettere dei lettori, gli articoli senza foto grande e quelli che aprono con il video.
  // Foto dell'apertura sul telefono (Cirano, 06.11.2026): la copertina, non piu' la foto grande; nel gestionale
  // («Sul cellulare» > «Articolo sul telefono») le si puo' dare una foto sua, un punto e un ingrandimento.
  const fotoMob = conFotoPosto(a, 'articolo_m')
  const srcMob = fotoMob.thumb || a.image
  const posMob = posManuale(a, 'articolo_m') || stileFotoCentrata(fotoMob.thumb ? fotoMob.focus_thumb : a.focus_image, 0.69)?.objectPosition || '50% 50%'
  const heroMobile = !!srcMob && doveVideo !== 'apertura' && !lettera
  const alzaMob = Math.max(0, Math.min(40, Number(a.alza_posti?.articolo_m) || 0))
  const minutiLettura = Math.max(1, Math.round((a.body || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200))
  // Altezza scelta nel gestionale (vince sul file foto-layout.json):
  //  - numero: altezza fissa su schermo largo (1440 px), su schermi piu' stretti in proporzione;
  //  - 'auto': la hero prende l'altezza della foto (niente tagli), massimo 850 px.
  //  - nessuna scelta: STANDARD = proporzione 2.89:1 (la hero del Grand Tasting, 1300x450,
  //    indicata da Cirano come misura giusta): le foto piu' alte si tagliano a quella forma,
  //    quelle piu' larghe restano intere. Le vecchie scelte in foto-layout.json restano valide.
  const heroPx = typeof a.foto_altezza === 'number' ? a.foto_altezza : null
  const heroStandard = a.foto_altezza == null && (a.foto_size === 'piena' || !a.foto_size)
  const heroClasse = heroPx ? 'w-full object-cover'
    : a.foto_altezza === 'auto' ? 'w-full h-auto max-h-[850px] object-cover'
    : heroStandard ? 'w-full h-auto object-cover'
    : `w-full ${heroAltezza} object-cover`
  // Larghezza/altezza vere della foto (punto focale): il browser riserva lo spazio prima
  // che la foto arrivi, cosi' il testo sotto non salta (CLS).
  const dimHero = a.focus_image?.w && a.focus_image?.h ? { width: a.focus_image.w, height: a.focus_image.h } : {}
  const heroStile = {
    // Stessa proporzione dell'anteprima del gestionale (larghezza 1440 : altezza scelta) su
    // OGNI schermo, calcolata sulla larghezza VERA della foto (aspect-ratio): con 100vw
    // contava anche la barra di scorrimento e la foto mostrava qualche pixel in piu' in basso
    // (spuntava la riga sotto MORRICONE). Tetto 850 px (come «Intera»).
    ...(heroPx ? { aspectRatio: `1440 / ${heroPx}`, height: 'auto', maxHeight: `${Math.max(850, heroPx)}px` } : {}),
    ...(heroStandard ? { maxHeight: `calc(100vw / ${HERO_STANDARD_RATIO})` } : {}),
    ...(stileFoto(a.focus_image, heroPx ? 1440 / heroPx : HERO_STANDARD_RATIO, a.foto_pos_y) ?? {}),
  }
  // Foto grande ingrandita con + e − nel gestionale (03.11.2026): stesso taglio dell'anteprima, cioe'
  // object-position x y e scale(zoom) con lo stesso punto come origine; il riquadro sopra taglia il resto.
  // Dal 18.11.2026 la foto si sposta in tutti i sensi e si rimpicciolisce fino al 50%: sotto il 100% il riquadro
  // ridotto resta attorno al punto scelto e il vuoto si riempie con la stessa foto sfocata (come l'apertura sul
  // telefono, HomeLocale LeadOrizzontale). Il punto orizzontale vale anche senza zoom, per le foto piu' larghe.
  const zoomScelto = Number(a.foto_zoom)
  const heroZoom = Number.isFinite(zoomScelto) && zoomScelto > 0 && zoomScelto !== 1 ? Math.max(0.5, Math.min(3, zoomScelto)) : null
  const heroPiccola = heroZoom != null && heroZoom < 1
  let heroPunto = '50% 50%'
  if (heroZoom || (a.foto_pos_x != null && a.foto_pos_x !== 50)) {
    const y = a.foto_pos_y ?? posizioneVerticale(a.focus_image, heroPx ? 1440 / heroPx : HERO_STANDARD_RATIO) ?? 50
    heroPunto = `${a.foto_pos_x ?? 50}% ${y}%`
    Object.assign(heroStile, { objectPosition: heroPunto }, heroZoom ? { transform: `scale(${heroZoom})`, transformOrigin: heroPunto } : {},
      heroPiccola ? { position: 'relative', borderRadius: 8 } : {})
  }
  const heroSfondo = heroPiccola && a.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...imgProps(a.image, '100vw', [480, 640])} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover blur-[14px]" style={{ objectPosition: heroPunto }} />
  ) : null

  // Dati strutturati NewsArticle: danno a Google titolo, data, autore, editore e
  // soprattutto l'ELENCO delle immagini (hero + galleria) associate all'articolo →
  // migliore comprensione e resa nella ricerca (anche immagini).
  const collaborazione = (a as { collaborazione?: string | null }).collaborazione || null
  const descLd = (a.subtitle || '').slice(0, 250)
  const inBreve = !lettera ? (a as { in_breve?: string }).in_breve || '' : ''
  // se il sottotitolo dice gia' le stesse cose (stesse parole per oltre il 60%), il riquadro visibile
  // sarebbe un doppione: la frase resta solo nei dati strutturati (abstract)
  const parole = (t: string) => new Set(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 3))
  const inBreveVisibile = (() => {
    if (!inBreve) return false
    const pb = parole(inBreve), ps = parole(a.subtitle || '')
    if (!pb.size) return false
    let comuni = 0
    for (const w of pb) if (ps.has(w)) comuni++
    return comuni / pb.size <= 0.6
  })()
  // ultima modifica vera, scritta da scripts/sync_nuovo_sito.mjs solo per gli articoli nati nel gestionale
  const modificato = (a as { modified?: string | null }).modified
  // una sola galleria per notizia: le versioni de/fr/en mostrano quella dell'articolo italiano (lib/foto.ts)
  const galleria = galleriaArticolo(a)
  const immaginiLd = [...new Set([a.image, ...galleria].filter((u): u is string => !!u && /^https?:\/\//i.test(u)))]
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title,
    ...(descLd ? { description: descLd } : {}),
    ...(immaginiLd.length ? { image: immaginiLd } : {}),
    ...(a.date ? { datePublished: a.date, dateModified: modificato && Date.parse(modificato) > Date.parse(a.date) ? modificato : a.date } : {}),
    inLanguage: a.lang,
    // autore collegato alla sua pagina /team/ (autorevolezza per Google e motori AI)
    author: (() => {
      const sl = autoreSlug(a.author)
      const p = sl ? autoreBySlug(sl) : undefined
      // "La Redazione" e' la testata, non una persona
      if (!a.author || p?.slug === 'la-redazione') return { '@type': 'Organization', '@id': ORG_ID, name: 'tuttoItalia.ch' }
      return { '@type': 'Person', name: autore, ...(p ? { '@id': `https://www.tuttoitalia.ch/team/${p.slug}#person`, url: `https://www.tuttoitalia.ch/team/${p.slug}`, ...(p.picture ? { image: p.picture } : {}), ...(p.position ? { jobTitle: p.position } : {}), ...(competenzeAutore(p.slug).length ? { knowsAbout: competenzeAutore(p.slug) } : {}), worksFor: { '@id': ORG_ID } } : {}) }
    })(),
    // editore = la testata (stesso @id dei dati del layout); logo PNG: Google non accetta SVG qui
    publisher: { '@type': 'NewsMediaOrganization', '@id': ORG_ID, name: 'tuttoItalia.ch', logo: { '@type': 'ImageObject', url: 'https://www.tuttoitalia.ch/logo-footer.png', width: 690, height: 163 } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': shareUrl },
    ...(a.category_name ? { articleSection: a.category_name.replace(/\s*\([^)]*\)\s*$/, '') } : {}),
    isAccessibleForFree: true,
    ...(inBreve ? { abstract: inBreve } : {}),
    ...(keywordsLd.length ? { keywords: keywordsLd.join(', ') } : {}),
  }

  // Una lettera dei lettori non e' un NewsArticle della redazione: pagina web con l'autore (il mittente)
  const ldFinale = lettera ? {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: a.title,
    ...(descLd ? { description: descLd } : {}),
    ...(a.date ? { datePublished: a.date } : {}),
    inLanguage: a.lang,
    author: { '@type': 'Person', name: autore },
    url: shareUrl,
    isAccessibleForFree: true,
  } : ld
  // Scheda dei video (VideoObject): su Webflow c'era, nel sito nuovo mancava
  const ldVideo = schemaVideo(a, shareUrl)
  // Briciole di pane Home > Rubrica > Articolo (controllo SEO/GEO del 28.10.2026: gli articoli non le avevano,
  // le schede evento e le pagine tag si'). Google le mostra al posto dell'indirizzo nei risultati.
  const homeLd = { it: ['Home', ''], de: ['Startseite', '/de'], fr: ['Accueil', '/fr'], en: ['Home', '/en'] }[a.lang as 'it' | 'de' | 'fr' | 'en'] || ['Home', '']
  const ldBriciole = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: homeLd[0], item: `https://www.tuttoitalia.ch${homeLd[1] || '/'}` },
      ...(a.category_name && a.category_slug ? [{ '@type': 'ListItem', position: 2, name: a.category_name.replace(/\s*\([^)]*\)\s*$/, ''), item: `https://www.tuttoitalia.ch/rubrica/${a.category_slug}` }] : []),
      { '@type': 'ListItem', position: a.category_name && a.category_slug ? 3 : 2, name: a.title, item: shareUrl },
    ],
  }

  return (
    <div>
      <LangMark lang={a.lang} traduzioni={traduzioniDi(a.slug)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldFinale) }} />
      {ldVideo && <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ldVideo)} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ldBriciole)} />
      {heroMobile && (
        <section className="sm:hidden relative overflow-hidden bg-[#0e0d0c] text-white">
          {/* foto alzata dal gestionale (foto_meta.alza_posti.articolo_m, 09.11.2026): sale fino al 40% e sotto
              il suo bordo inferiore specchiato e sfocato riempie lo spazio, come «Dalla tua regione» */}
          <div className="absolute inset-0" style={alzaMob ? { transform: `translateY(-${alzaMob}%)` } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(srcMob!, '100vw', [480, 640, 960, 1200, 1600, 2000])} alt={a.title} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" style={conZoom(a, 'articolo_m', { objectPosition: posMob }, posMob, srcMob)} />
            {alzaMob > 0 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...imgProps(srcMob!, '100vw', [480, 640])} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute left-0 h-full w-full object-cover"
                style={{ ...conZoom(a, 'articolo_m', { objectPosition: posMob }, posMob), top: '100%', transform: 'scaleY(-1)', filter: 'blur(6px)' }} />
            )}
          </div>
          <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(14,13,12,.12) 0%,rgba(14,13,12,0) 28%,rgba(14,13,12,.62) 60%,#0e0d0c 100%)' }} />
          <div className="relative z-10 flex min-h-[min(80svh,640px)] flex-col justify-end px-5 pb-5 pt-40">
            {a.category_name && a.category_slug && (
              <Link href={`/rubrica/${a.category_slug}`} className="self-start font-sans text-[12px] font-extrabold uppercase tracking-[.16em] text-[#ff8a9a]">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
            )}
            {collaborazione && (
              <div className="mt-2 font-sans text-[11.5px] font-semibold uppercase tracking-[.08em] text-white/80">{IN_COLLABORAZIONE[a.lang] || IN_COLLABORAZIONE.it} {collaborazione}</div>
            )}
            {/* il titolo vero (h1) e' quello della testata di sempre, nascosta sul telefono */}
            <div role="heading" aria-level={1} className={`mt-2.5 font-cooper font-bold tracking-[-.03em] [text-wrap:balance] ${a.title.length > 80 ? 'text-[26px] leading-[1.1]' : a.title.length > 55 ? 'text-[30px] leading-[1.06]' : 'text-[36px] leading-[1.02]'}`}>{a.title}</div>
            {a.subtitle && <p className="mt-3 font-sans text-[16px] leading-[1.45] text-white/85">{a.subtitle}</p>}
            <PulsantiApertura lang={a.lang} minuti={minutiLettura} nFoto={galleria.length} video={!!a.video && doveVideo !== 'nessuno'} />
          </div>
        </section>
      )}
      {/* sul telefono con l'apertura nuova: testata, foto grande e sottotitolo di sempre solo da 640 px in su */}
      <div className={heroMobile ? 'hidden sm:block' : undefined}>
      {/* ===== Testata articolo: categoria + titolo centrato + sottotitolo ===== */}
      <div className="border-t border-line">
        {/* Il titolo resta nella colonna stretta di sempre; il sottotitolo puo'
            allargarsi, cosi' una frase come quella dell'articolo sulla
            settimana bianca ci sta su una riga sola invece di spezzarsi. */}
        {/* Rubrica (Cirano, 02.11.2026, variante B): niente piu' scritta rossa sopra il titolo. Da tablet in su
            «Home › Rubrica» sta nella riga dei bottoni dell'header e la voce del menu resta accesa (lo stile
            qui sotto, senza JavaScript); sul telefono quella riga non c'e' e le briciole stanno sopra il titolo. */}
        {a.category_name && a.category_slug && (<>
          <style dangerouslySetInnerHTML={{ __html: `.voce-menu[data-href="/rubrica/${a.category_slug}"]{background:#fff;color:#000;box-shadow:0 1px 3px rgba(0,0,0,.12);text-decoration:underline;text-decoration-color:rgb(var(--primary));text-decoration-thickness:2.5px;text-underline-offset:6px}:root[data-theme="dark"] .voce-menu[data-href="/rubrica/${a.category_slug}"]{background:#3a3e46;color:#fff;box-shadow:none}` }} />
          <BricioleRubrica casa={homeLd[0]} casaHref={homeLd[1] ? homeLd[1] + '/' : '/'} nome={a.category_name.replace(/\s*\([^)]*\)\s*$/, '')} href={`/rubrica/${a.category_slug}`} />
        </>)}
        <div className="max-w-[1180px] mx-auto text-center px-3.5 sm:px-10 pt-3 sm:pt-4 pb-3 sm:pb-3">
          {a.category_name && a.category_slug && (
            <nav aria-label="Briciole" className="briciole-rubrica justify-center sm:hidden">
              <Link href={homeLd[1] ? homeLd[1] + '/' : '/'}>{homeLd[0]}</Link>
              <span aria-hidden="true">›</span>
              <Link href={`/rubrica/${a.category_slug}`} className="briciole-attiva">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
            </nav>
          )}
          {/* Articolo a pagamento: dichiarato prima del titolo (linee editoriali) */}
          {collaborazione && (
            <div className="mt-2 font-sans text-[12px] font-semibold uppercase tracking-[.08em] text-corpo">
              {IN_COLLABORAZIONE[a.lang] || IN_COLLABORAZIONE.it} {collaborazione}
            </div>
          )}
          {/* Sul telefono i titoli lunghi un pelo piu' piccoli: 3, al massimo 4 righe (Cirano, 21.10.2026).
              I titoli corti restano a 28px; da sm in su non cambia nulla. */}
          <h1 className={`font-cooper font-bold text-ink ${a.title.length > 80 ? 'text-[22px] leading-[26px]' : a.title.length > 55 ? 'text-[24px] leading-[28px]' : 'text-[28px] leading-[33px]'} sm:text-[46px] sm:leading-[54px] tracking-[-.02em] mt-2 sm:mt-0 mb-2 max-w-[1120px] mx-auto [text-wrap:balance]`}>
            {a.title}
          </h1>
          {/* le lettere dei lettori si dichiarano subito per quello che sono */}
          {lettera && (
            <span className="inline-block mt-2 font-cooper font-semibold text-[12px] uppercase tracking-[.1em] text-primary border border-primary rounded-full px-3.5 py-1">{tl.etichetta}</span>
          )}
        </div>
      </div>

      {/* ===== Immagine principale: a tutta pagina (full-bleed) o contenuta nella
              larghezza del contenuto, scelta per-articolo in content/foto-layout.json ===== */}
      {doveVideo === 'apertura' && a.video ? (
        <div className="max-w-[1180px] mx-auto px-0 sm:px-10">
          {isFacebook(a.video)
            ? <div className="px-4 sm:px-0"><VideoFacebook url={a.video} forma={a.video_forma} credito={a.video_credito} lang={a.lang} title={a.title} tondo /></div>
            : /\.(mp4|webm|mov|m4v)(\?|$)/i.test(a.video)
            ? <video controls playsInline preload="metadata" poster={a.video_poster || a.image || a.thumb || undefined} className="w-full aspect-video bg-black sm:rounded-md" title={a.title}>{fontiVideo(a.video)}</video>
            : <VideoIncorporato src={a.video} title={a.title} tondo />}
        </div>
      ) : a.image && (heroContenuta ? (
        <div className="max-w-[1180px] mx-auto px-5 sm:px-10">
          <div className={heroZoom ? 'relative overflow-hidden' : undefined}>
            {heroSfondo}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(a.image, '(min-width: 1180px) 1100px, 100vw', [480, 640, 960, 1200, 1600])} alt={a.title} fetchPriority="high" className={heroClasse} style={heroStile} {...dimHero} />
          </div>
        </div>
      ) : heroZoom ? (
        <div className="relative overflow-hidden">
          {heroSfondo}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...imgProps(a.image, '100vw', [480, 640, 960, 1200, 1600, 2000])} alt={a.title} fetchPriority="high" className={heroClasse} style={heroStile} {...dimHero} />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...imgProps(a.image, '100vw', [480, 640, 960, 1200, 1600, 2000])} alt={a.title} fetchPriority="high" className={heroClasse} style={heroStile} {...dimHero} />
      ))}

      {/* ===== Sottotitolo (lede) SOTTO la foto Hero ===== */}
      {a.subtitle && (
        <div className="max-w-[860px] mx-auto text-center px-5 sm:px-8 mt-7">
          <p className="font-sans text-[18px] leading-[25px] sm:text-[21px] sm:leading-[29px] text-corpo">{a.subtitle}</p>
        </div>
      )}
      </div>
      {/* ===== In breve: chi, cosa, dove, quando (gestionale, lib/in-breve.ts). La riga che Google
              e gli assistenti AI citano; mai sulle lettere dei lettori (28.10.2026) ===== */}

      {/* ===== Banner leaderboard sotto la foto: si AGGANCIA sotto al menu fisso,
              alzato di 15px, e si rimpicciolisce fino al 50% verso il centro
              seguendo lo scroll (vedi BannerAgganciato) ===== */}
      {/* Sul telefono questo banner scende sotto il riquadro «In breve» (Cirano, 06.11.2026): qui resta solo da
          1024 px in su. lazy: lo spazio nascosto non chiede nulla all'ad-server e non conta impressioni. */}
      <BannerAgganciato className="hidden lg:block">
        <BannerSlot slot="articolo-top" variant="leaderboard" lang={a.lang} label="bottom" boxed lazy />
      </BannerAgganciato>

      {/* ===== Video (se presente) ===== */}
      {a.video && doveVideo === 'alto' && (
        <div id="art-video" className="max-w-[900px] mx-auto px-4 mt-6">
          {/* un nostro video caricato nel gestionale (file su media.tuttoitalia.ch, 02.11.2026): lettore del browser */}
          {isFacebook(a.video)
            ? <VideoFacebook url={a.video} forma={a.video_forma} credito={a.video_credito} lang={a.lang} title={a.title} />
            : /\.(mp4|webm|mov|m4v)(\?|$)/i.test(a.video)
            ? <video controls playsInline preload="metadata" poster={a.video_poster || a.image || a.thumb || undefined} className="w-full aspect-video bg-black" title={a.title}>{fontiVideo(a.video)}</video>
            : <VideoIncorporato src={a.video} title={a.title} />}
        </div>
      )}

      {/* ===== Barra progresso lettura (linea sottile in cima) ===== */}
      <ProgressBar />
      <VideoVerticali />

      {/* ===== Corpo: aside autore | testo | sidebar correlati ===== */}
      <div id="art-corpo" className="container-tt">
        <div className="grid lg:grid-cols-[.25fr_1fr_.5fr] gap-x-[11px] items-start pt-[18px] lg:pt-10">

          {/* aside autore: alta quanto la riga (self-stretch) cosi' il box evento/prodotto
              qui sotto puo' restare agganciato mentre si legge, fino alla fine dell'articolo */}
          <aside className="mb-[18px] lg:mb-0 lg:self-stretch">
            {/* Telefono e tablet (Cirano, 06.11.2026, simulazione «Autore e azioni» versione 1): autore piccolo su
                una riga e quattro bottoni uguali. Da 1024 px in su resta la colonna di sempre qui sotto. */}
            <div className="lg:hidden">
              {/* firma su una riga sola, senza cerchio (Cirano, 18.11.2026, simulazione https://claude.ai/artifact/6N2WfQ7tHzgDd5nCYgEJDQ, testa C) */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-[13.5px] text-meta">
                {autoreUrl
                  ? <Link href={autoreUrl} className="font-bold text-ink">{autore}</Link>
                  : <span className="font-bold text-ink">{autore}</span>}
                <span aria-hidden>·</span>
                <span>{fmtData(a.date, a.lang)}</span>
                {!lettera && <><span aria-hidden>·</span><span>{minutiLettura} {MIN_BREVE[a.lang] || MIN_BREVE.it}</span></>}
              </div>
              {/* telefono e tablet: «In breve» subito sotto l'autore, i bottoni sotto «In breve» (Cirano, 16.11.2026,
                  simulazione https://claude.ai/artifact/Bo6ZX2547sWb9hWRCFDhR6). Classe diversa da .in-breve: BannerAgganciato cerca quella. */}
              {inBreveVisibile && (
                <div className="in-breve-tel mt-4 border-l-[3px] border-primary pl-3.5">
                  <div className="mb-1.5 font-sans font-extrabold uppercase tracking-[.13em] text-[12px] text-primary">{IN_BREVE[a.lang as 'it'] || IN_BREVE.it}</div>
                  <p className="m-0 font-sans font-bold text-[19px] leading-[1.38] tracking-[-.01em] text-ink">{inBreve}</p>
                </div>
              )}
              <AzioniArticolo lang={a.lang} titolo={a.title} link={linkBreveSito('n', a.id)} slug={a.slug} url={shareUrl} foto={a.image || undefined} etichettaSalva={lettera ? tl.salva : undefined} />
            </div>
            <div className="hidden lg:flex lg:flex-col items-center lg:items-start gap-4">
              {avatar(65, 'text-[20px]')}
              <div>
                <div className="meta-text">{lettera ? tl.inviataDa : SCRITTO_DA[a.lang]}</div>
                {autoreUrl ? (
                  <Link href={autoreUrl} className="font-sans text-[15px] text-ink hover:text-primary transition-colors">{autore}</Link>
                ) : (
                  <div className="font-sans text-[15px] text-ink">{autore}</div>
                )}
                <div className="meta-text mt-1">{fmtData(a.date, a.lang)}</div>
              </div>
            </div>
            {/* share */}
            <div className="hidden lg:flex gap-2 mt-5">
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" aria-label="Condividi su LinkedIn"
                className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink hover:border-ink">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" /></svg>
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(a.title)}`} target="_blank" rel="noopener noreferrer" aria-label="Condividi su X"
                className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink hover:border-ink">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" /></svg>
              </a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" aria-label="Condividi su Facebook"
                className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink hover:border-ink">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" /></svg>
              </a>
            </div>
            {/* link breve, da copiare e mandare su WhatsApp */}
            <div className="hidden lg:block"><LinkBreve url={linkBreveSito('n', a.id)} lang={a.lang} className="mt-5" /></div>
            {/* salva articolo nell'area membri */}
            <div className="mt-5 hidden lg:block">
              <SalvaArticolo slug={a.slug} titolo={a.title} url={shareUrl} foto={a.image || undefined} lang={a.lang} etichetta={lettera ? tl.salva : undefined} />
            </div>
            {/* box evento (prevendita) o prodotto (acquista), scelto nel gestionale:
                segue lo scroll sotto al banner agganciato, come la colonna dei correlati */}
            {/* Sotto "Salva articolo", agganciati insieme allo scroll: il box evento/prodotto
                (quando c'è) e lo skyscraper 300x600, che compare in dissolvenza scendendo nel
                corpo (Cirano, 03.11.2026). A destra restano il banner agganciato in cima e gli
                Articoli correlati. */}
            {/* Agganciati 16 px sotto l'header (prima 96): il box sta vicino al menu e lo skyscraper sotto
                sale e si vede di piu'. Lo skyscraper misura lo spazio che resta fino al fondo dello schermo
                e sceglie un formato che ci sta intero (components/SkyscraperSinistra.tsx, Cirano 04.11.2026) */}
            {(boxScelto || evAuto.length > 0) ? (
              <div className="mt-6 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)] w-full lg:w-fit max-w-full">
                {/* sui monitor larghi il box e lo skyscraper finiscono dove finisce «Salva articolo» e
                    sporgono a sinistra nel margine; sotto i 1500px il margine non basta e restano a sinistra */}
                <SagomaSalva lang={a.lang} etichetta={lettera ? tl.salva : undefined} />
                <div className="w-0 min-w-full flex min-[1500px]:justify-end">
                {evScelti.length > 1 ? <BoxEventiMulti eventi={evScelti} lang={a.lang} titolo={boxScelto?.titolo} />
                  : evScelti.length === 1 ? <BoxCta box={{ ...boxScelto!, evento_id: evScelti[0].id, data: null, ora: null, luogo: null, url: null }} lang={a.lang} />
                  : boxScelto ? <BoxCta box={boxScelto} lang={a.lang} />
                  : evAuto.length === 1 ? <BoxCta box={{ tipo: 'evento', evento_id: evAuto[0].id }} lang={a.lang} />
                  : <BoxEventiMulti eventi={evAuto} lang={a.lang} />}
                </div>
                {/* skyscraper 300x600 sotto il box: bordo destro allineato a «Salva articolo», si estende a sinistra. Nascosto su mobile (Cirano, 03.11.2026) */}
                <SkyscraperSinistra sticky={false} className="mt-6 w-0 min-w-full hidden lg:flex min-[1500px]:justify-end">
                  <div className="w-[300px] max-w-full min-[1500px]:max-w-none min-[1500px]:shrink-0 sky-sinistra"><BannerSlot slot="articolo-sidebar" variant="sidebar" lang={a.lang} label="top" nienteHouse /></div>
                </SkyscraperSinistra>
              </div>
            ) : (
              <div className="mt-6 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)] w-full lg:w-fit max-w-full">
                {/* skyscraper 300x600: il bordo destro si allinea alla fine di «Salva articolo» (sagoma
                    invisibile come riferimento) e poi si estende verso sinistra nel margine sui monitor
                    larghi; sotto i 1500px resta allineato a sinistra (Cirano, 03.11.2026) */}
                <SagomaSalva lang={a.lang} etichetta={lettera ? tl.salva : undefined} />
                <SkyscraperSinistra sticky={false} className="w-0 min-w-full hidden lg:flex min-[1500px]:justify-end">
                  <div className="w-[300px] max-w-full min-[1500px]:max-w-none min-[1500px]:shrink-0 sky-sinistra"><BannerSlot slot="articolo-sidebar" variant="sidebar" lang={a.lang} label="top" nienteHouse /></div>
                </SkyscraperSinistra>
              </div>
            )}
          </aside>

          {/* corpo articolo */}
          <article className="min-w-0">
            <div className="max-w-[720px] mx-auto">
              {/* «In breve» in cima al testo, stessa larghezza, verde chiaro con filetto (Cirano, 03.11.2026,
                  variante A https://claude.ai/artifact/Kc3bF9w7o4zGgXk698H6rZ). Prima era sotto il banner, centrato sulla pagina. */}
              {inBreveVisibile && (
                <div className="in-breve hidden lg:block mb-8 border-l-[3px] border-primary pl-5">
                  <div className="mb-1.5 font-sans font-extrabold uppercase tracking-[.13em] text-[12.5px] text-primary">{IN_BREVE[a.lang as 'it'] || IN_BREVE.it}</div>
                  <p className="m-0 font-sans font-bold text-[21px] leading-[1.38] tracking-[-.01em] text-ink">{inBreve}</p>
                </div>
              )}
              {/* telefono e tablet: il banner di testa dell'articolo arriva qui, dopo «In breve» (06.11.2026) */}
              <div className="lg:hidden mt-9 mb-9 w-full [&:has(>[data-banner-slot]:empty)]:hidden">
                <BannerSlot slot="articolo-top" variant="leaderboard" lang={a.lang} label="bottom" boxed lazy />
              </div>
              {a.body && <ContoPrevendita />}
              {a.body && corpoConBanner(a.body, a.lang, (evScelti.length ? evScelti : evAuto).map(e => ({ date: e.date, time: e.time, doors: e.doors, city: nomeCitta(e.city, a.lang as Lang), venue: e.venue, ticketUrl: e.ticketUrl, concerto: /concert|konzert/i.test(e.category || '') })))}

              {galleria.length > 0 && (
                <div id="art-foto" />
              )}
              {galleria.length > 0 && (
                <Galleria images={galleria} titolo={t.galleria} soggetto={a.title} alts={galleria.map(u => altFoto(u, a.lang) || altGalleriaCollegata(a, u))} fuochi={galleria.map(fuocoFoto)} lang={a.lang}
                  vista={a.galleria_vista || (a.lang !== 'it' && traduzioniDi(a.slug)?.it ? articoloBySlug(traduzioniDi(a.slug)!.it!)?.galleria_vista : undefined) || 'carosello'} />
              )}

              {/* fotografi dell'articolo (gestionale, editor > Fotografi): foto, nome, luogo e pagina con tutte le foto */}
              {!lettera && <FirmaFotografi slugs={a.fotografi || []} lang={a.lang} />}

              {/* ===== Argomenti (tag): link se il tag ha una pagina ===== */}
              {/* soluzione C (Cirano, 14.11.2026 sul telefono, dal 18.11.2026 anche su desktop): titoletto col filetto rosso e argomenti come link sottolineati */}
              {tagMostrati.length > 0 && (
                <div className="mt-10 sm:pt-7 sm:border-t sm:border-line">
                  <div className="mb-1.5 font-sans text-[12px] font-extrabold uppercase tracking-[.13em] text-meta">{TAG_T[a.lang]}</div>
                  <p className="m-0 font-sans text-[15px] leading-[2]">
                    {tagMostrati.map((tg, i) => (
                      <span key={tg.slug}>
                        {i > 0 && <span className="mx-2 text-meta" aria-hidden>/</span>}
                        {conPagina.has(tg.slug)
                          ? <Link href={`/tags/${tg.slug}`} className="font-bold text-ink underline decoration-primary decoration-2 underline-offset-[5px]">{tg.name}</Link>
                          : <span className="font-bold text-ink">{tg.name}</span>}
                      </span>
                    ))}
                  </p>
                </div>
              )}

              {/* «Vuoi essere avvisato quando pubblicheremo articoli simili?» sugli argomenti qui sopra */}
              {!lettera && tagMostrati.length > 0 && avvisaSimili(a) && (
                <AvvisaSimili slug={a.slug} lang={a.lang} argomenti={tagMostrati.map(tg => ({ slug: slugTag(tg.name), nome: tg.name }))} />
              )}

              {/* box autore in fondo: fine articolo (100% barra lettura) */}
              {/* telefono (Cirano, 14.11.2026, soluzione B): scheda dell'autore con la freccia verso la sua pagina */}
              <div className={`sm:hidden mt-8 ${concertiSotto ? '' : 'border-b border-line pb-8'}`}>{/* telefono: una sola linea, dopo la firma (Cirano, 14.11.2026) */}
                {(() => {
                  const dentro = (<>
                    {avatar(48, 'text-[16px]')}
                    <div className="min-w-0 flex-1 font-sans">
                      <div className="text-[12.5px] text-meta">{lettera ? tl.inviataDa : SCRITTO_DA[a.lang]}</div>
                      <div className="text-[16px] font-bold text-ink">{autore}</div>
                    </div>
                    {autoreUrl && <span className="flex-none text-meta" aria-hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg></span>}
                  </>)
                  return autoreUrl
                    ? <Link href={autoreUrl} className="flex items-center gap-3 rounded-2xl bg-[#f4f4f2] dark:bg-card px-4 py-3.5">{dentro}</Link>
                    : <div className="flex items-center gap-3 rounded-2xl bg-[#f4f4f2] dark:bg-card px-4 py-3.5">{dentro}</div>
                })()}
              </div>
              <div id="art-fine" className="hidden sm:flex border-t border-line mt-8 pt-4 pb-2 items-center gap-3.5">
                {avatar(52, 'text-[18px]')}
                <div>
                  <div className="meta-text">{lettera ? tl.inviataDa : SCRITTO_DA[a.lang]}</div>
                  {autoreUrl ? (
                    <Link href={autoreUrl} className="font-cooper font-semibold text-[16px] text-ink hover:text-primary transition-colors">{autore}</Link>
                  ) : (
                    <div className="font-cooper font-semibold text-[16px] text-ink">{autore}</div>
                  )}
                  {profilo?.position && <div className="meta-text mt-0.5">{profilo.position}</div>}
                </div>
              </div>

              {/* Articoli sui concerti: i prossimi concerti in Svizzera e il calendario, staccati dall'articolo
                  dopo la firma (Cirano, 18.11.2026, soluzione C; prima era una frase verde sotto gli Argomenti) */}
              {concertiSotto && (
                <ProssimiConcerti lang={a.lang as Lang} escludi={evAuto.map(e => e.id)} />
              )}
            </div>
          </article>

          {/* sidebar correlati sticky: parte sotto al banner agganciato in cima */}
          <aside id="correlati-col" className="lg:pl-[30px] lg:sticky lg:top-[calc(var(--hdr-h,64px)+96px)]">
            {rel.length > 0 && (
              <>
                <div className="mb-4 mt-10 lg:mt-0">{/* senza la riga grigia sopra (Cirano, 03.11.2026); sul telefono staccato dalla scheda autore */}
                  {/* telefono: titolo nero e grande (Cirano, 14.11.2026, soluzione B) */}
                  <span className="sm:hidden font-sans text-[21px] font-black tracking-[-.01em] text-ink">{lettera ? tl.correlati : CORRELATI_T[a.lang]}</span>
                  <span className="hidden sm:inline font-sans font-extrabold uppercase tracking-[.13em] text-[12.5px] text-primary">{lettera ? tl.correlati : CORRELATI_T[a.lang]}</span>
                </div>
                {/* Prima notizia in grande con pannello «vetro», poi elenco numerato con la rubrica in una
                    pastiglia rosa e sfondo morbido al passaggio del mouse (scelta di Cirano, 19.10.2026).
                    Foto come sfondo CSS e non <img>: Google non deve poter scegliere la foto di un
                    correlato come miniatura di QUESTO articolo (successo con Brignano, foto Tozzi). */}
                {rel.slice(0, 1).map(r0 => conFotoPosto(r0, 'correlati')).map(r => (
                  <Link key={r.id} href={`/news/${r.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-night mb-3">
                    {(r.image || r.thumb) && (() => {
                      // Con la posizione scelta nel gestionale (alza_rel) la foto parte dal centro come nell'anteprima del
                      // gestionale, non dal taglio automatico sui volti: online si vede quello che si e' visto li'
                      // (MindSwiss, 30.10.2026). Il punto scelto a mano (card_focus) vale comunque, anche li'.
                      const pos = posManuale(r, 'card') || (r.card_alza_rel && !r.card_focus ? 'center' : fotoCard(r, 4 / 3).pos || 'center')
                      const sfondo = conZoom(r, 'card', { backgroundImage: `image-set(url("${imgW(fotoNitida(r, 4 / 3).src!, 640)}") 1x, url("${imgW(fotoNitida(r, 4 / 3).src!, 1200)}") 2x)`, backgroundPosition: pos }, pos, fotoNitida(r, 4 / 3).src)
                      // foto alzata (+) o abbassata (-) dal gestionale (foto_meta.card.alza_rel): nello spazio che resta, il bordo specchiato e sfocato
                      return r.card_alza_rel ? (
                        <span className="absolute inset-0 block transition-transform duration-500 ease-out group-hover:scale-105">
                          <span className="absolute inset-0 block" style={{ transform: `translateY(${-r.card_alza_rel}%)` }}>
                            <span role="img" aria-label={r.title} className="absolute inset-0 block bg-cover bg-center" style={sfondo} />
                            <span aria-hidden className="absolute left-0 w-full h-full block bg-cover bg-center" style={{ ...sfondo, top: r.card_alza_rel > 0 ? '100%' : '-100%', transform: 'scaleY(-1)', filter: 'blur(6px)' }} />
                          </span>
                        </span>
                      ) : (
                        <span role="img" aria-label={r.title} className="absolute inset-0 block bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-105" style={sfondo} />
                      )
                    })()}
                    <span className="absolute left-2 right-2 bottom-2 block rounded-xl border border-white/10 bg-[rgba(15,15,15,.58)] px-3 py-2.5 text-white backdrop-blur-md">
                      <span className="block font-sans font-bold text-[10.5px] leading-none tracking-[.1em] uppercase text-[#ff9aa8]">
                        {[r.category_name?.replace(/\s*\([^)]*\)\s*$/, ''), fmtData(r.date, r.lang)].filter(Boolean).join(' · ')}
                      </span>
                      <span className="block font-cooper font-bold text-[15.5px] leading-[1.25] mt-1.5 line-clamp-3">{titoloStretto(r)}</span>
                    </span>
                  </Link>
                ))}
                <div>
                  {rel.slice(1).map(r0 => conFotoPosto(r0, 'mini')).map((r, k) => (
                    <Link key={r.id} href={`/news/${r.slug}`}
                      // foto piu' grandi del 15% (20.10.2026): da 64 a 74 px. La misura sta
                      // in due posti, la colonna della griglia e il riquadro: vanno cambiate
                      // insieme, altrimenti resta una fessura vuota a destra.
                      // senza numeri, con una riga sottile fra un articolo e l'altro (Cirano, 28.10.2026)
                      // ancora +30% (05.11.2026): da 74 a 96 px; poi 60 px piu' larghe a parita' di altezza (05.11.2026): 156x96
                      className={`group grid grid-cols-[minmax(0,1fr)_156px] gap-3 items-start py-3.5 border-line transition-colors ${k > 0 ? 'border-t' : ''}`}>
                      <span className="block min-w-0">
                        {r.category_name && (
                          <span className="inline-block rounded-md bg-[#fdecef] dark:bg-primary/20 px-2 py-1 font-sans font-bold text-[10px] leading-none tracking-[.08em] uppercase text-primary">
                            {r.category_name.replace(/\s*\([^)]*\)\s*$/, '')}
                          </span>
                        )}
                        <span className="block font-cooper font-semibold text-[14.5px] leading-[1.3] text-ink mt-1.5 line-clamp-3 group-hover:text-primary transition-colors">{titoloStretto(r)}</span>
                        <span className="block font-sans text-[12px] text-meta mt-1">{fmtData(r.date, r.lang)}</span>
                      </span>
                      {(r.image || r.thumb) && (
                        <span role="img" aria-label={r.title} className="block w-[156px] h-[96px] rounded-lg bg-cover bg-center bg-line"
                          style={{ backgroundImage: `url("${imgW(fotoNitida(r, 156 / 96).src!, 480)}")`, backgroundPosition: posManuale(r, 'mini') || (r.card_pos_mini != null ? `${r.card_pos_mini}% ${r.card_pos_mini}%` : (fotoCard(r, 156 / 96).pos || 'center') )}} />
                      )}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </aside>
        </div>
      </div>

      {/* ===== Carosello: notizie e foto sullo stesso artista ===== */}
      {artista && <CaroselloArtista nome={artista.nome} storie={artista.storie} lang={a.lang} />}

      {/* ===== Commenti e parere dei lettori (proposta B, 20.10.2026): a sinistra la card dei
           commenti, a destra la colonna fissa con Mi piace / Non mi piace, gradimento e spunto ===== */}
      <section className="container-tt mt-10">
        <div className="max-w-[1060px] mx-auto grid lg:grid-cols-[minmax(0,1fr)_300px] gap-[18px] items-start">
          <div className="order-2 lg:order-1 min-w-0"><Commenti slug={a.slug} lang={a.lang} card /></div>
          <aside className="order-1 lg:order-2 rounded-[18px] border border-line bg-card p-5 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
            <MeinungConta slug={a.slug} lang={a.lang} sorelle={Object.values(traduzioniDi(a.slug) || {}).filter((s): s is string => !!s && s !== a.slug)} colonna />
          </aside>
        </div>
      </section>

      {/* ===== Background banner a tutta larghezza: si rivela scrollando (come italians.ch) ===== */}
      <BackgroundBanner slot={`articolo-bg-${a.slug}`} />

      {/* ===== Banner articolo (sfondo grigio come il sito storico) ===== */}
      <section className="bg-[rgb(var(--adfill))] py-10 mt-12">
        <div className="container-tt">
          <BannerSlot slot="articolo-banner" variant="vertical" lang={a.lang} label="top" />
        </div>
      </section>

      {/* ===== Continua con la lettura (caricamento progressivo: 12 + banner + 12
              + bottone, poi pagine da 24 con pubblicità in mezzo) ===== */}
      <ContinuaLettura lang={a.lang} escludi={[a.slug, ...rel.map(r => r.slug)]} titolo={CONTINUA[a.lang]} leggi={LEGGI[a.lang]} />
    </div>
  )
}
