import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import type { Metadata } from 'next'
import { eventiArchivio, eventoInLingua, EVENTI_BASE } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { TE, OG_LOCALE, LOCALE, alternatesEventi, eventiPathL, eventiUrlL, eventoPathL, nomeCitta, nomeCategoria } from '@/lib/eventi-i18n'
import { imgProps } from '@/lib/img'
import { stileFotoCentrata } from '@/lib/foto-focus'
import AnniArchivio from './AnniArchivio'

// Indice dell'archivio, una pagina per lingua (/eventi/archivio, /de/eventi/archivio...).
// Serve a due cose: dare a chi legge un posto dove ritrovare un concerto a cui
// è stato, e dare ai motori un punto d'ingresso HTML verso le schede passate.
// Senza questa pagina quelle schede sarebbero orfane: raggiungibili solo dal
// sitemap, che è un suggerimento, non un collegamento.

const TA = {
  it: {
    title: 'Archivio eventi italiani in Svizzera | TuttoItalia',
    desc: 'Gli eventi italiani in Svizzera già svolti dal 2008 a oggi: concerti, spettacoli e feste della comunità italiana, anno per anno, con data e luogo.',
    og: 'Archivio eventi italiani in Svizzera', ogDesc: 'Concerti, spettacoli e feste della comunità italiana in Svizzera già svolti, anno per anno.',
    keywords: ['archivio eventi italiani', 'concerti italiani Svizzera', 'eventi passati', 'comunità italiana'],
    intro: (k: number) => `Gli eventi italiani già svolti, dal 2008 a oggi: ${k} date anno per anno. Per quelli in programma c'è il `,
    vuoto: 'Qui finiranno gli eventi già svolti. Per ora ci sono solo quelli in programma, nel ',
    calendario: 'calendario', senzaData: 'Senza data', archivio: 'Archivio',
  },
  de: {
    title: 'Archiv der italienischen Events in der Schweiz | TuttoItalia',
    desc: 'Die vergangenen italienischen Events in der Schweiz seit 2008: Konzerte, Shows und Feste der italienischen Gemeinschaft, Jahr für Jahr, mit Datum und Ort.',
    og: 'Archiv der italienischen Events in der Schweiz', ogDesc: 'Vergangene Konzerte, Shows und Feste der italienischen Gemeinschaft in der Schweiz, Jahr für Jahr.',
    keywords: ['Archiv italienische Events', 'italienische Konzerte Schweiz', 'vergangene Events', 'italienische Gemeinschaft'],
    intro: (k: number) => `Die vergangenen italienischen Events seit 2008: ${k} Termine, Jahr für Jahr. Die kommenden findest du im `,
    vuoto: 'Hier erscheinen die vergangenen Events. Zurzeit gibt es nur die kommenden, im ',
    calendario: 'Kalender', senzaData: 'Ohne Datum', archivio: 'Archiv',
  },
  fr: {
    title: 'Archives des événements italiens en Suisse | TuttoItalia',
    desc: 'Les événements italiens en Suisse déjà passés, de 2008 à aujourd’hui : concerts, spectacles et fêtes de la communauté italienne, année par année, avec date et lieu.',
    og: 'Archives des événements italiens en Suisse', ogDesc: 'Concerts, spectacles et fêtes de la communauté italienne en Suisse déjà passés, année par année.',
    keywords: ['archives événements italiens', 'concerts italiens Suisse', 'événements passés', 'communauté italienne'],
    intro: (k: number) => `Les événements italiens déjà passés, de 2008 à aujourd’hui : ${k} dates, année par année. Pour ceux à venir, consulte le `,
    vuoto: 'Ici apparaîtront les événements passés. Pour l’instant il n’y a que ceux à venir, dans le ',
    calendario: 'calendrier', senzaData: 'Sans date', archivio: 'Archives',
  },
  en: {
    title: 'Archive of Italian events in Switzerland | TuttoItalia',
    desc: 'Italian events in Switzerland that have already taken place, from 2008 to today: concerts, shows and community celebrations, year by year, with date and venue.',
    og: 'Archive of Italian events in Switzerland', ogDesc: 'Past concerts, shows and celebrations of the Italian community in Switzerland, year by year.',
    keywords: ['Italian events archive', 'Italian concerts Switzerland', 'past events', 'Italian community'],
    intro: (k: number) => `Italian events that have already taken place, from 2008 to today: ${k} dates, year by year. For upcoming ones, see the `,
    vuoto: 'Past events will appear here. For now there are only upcoming ones, in the ',
    calendario: 'calendar', senzaData: 'No date', archivio: 'Archive',
  },
}

export function metadataArchivio(lang: Lang = 'it'): Metadata {
  const a = TA[lang]
  return {
    title: a.title,
    description: a.desc,
    keywords: a.keywords,
    alternates: alternatesEventi(lang, '/archivio'),
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      title: a.og, description: a.ogDesc, url: eventiUrlL(lang, '/archivio'), type: 'website', siteName: 'tuttoItalia.ch',
      locale: OG_LOCALE[lang], images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
    },
  }
}

/** Raggruppa per anno, dal più recente. */
function perAnno(eventi: ReturnType<typeof eventiArchivio>, senzaData: string) {
  const gruppi = new Map<string, typeof eventi>()
  for (const e of eventi) {
    const anno = (e.date || '').slice(0, 4) || senzaData
    if (!gruppi.has(anno)) gruppi.set(anno, [])
    gruppi.get(anno)!.push(e)
  }
  return [...gruppi.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

export default function ArchivioEventi({ lang = 'it' }: { lang?: Lang }) {
  const a = TA[lang]
  const eventi = eventiArchivio()
  const calendario = <Link href={eventiPathL(lang)} className="underline hover:text-[#0a7343]">{a.calendario}</Link>

  return (
    <div>
      <div className="border-t border-line">
        <div className="max-w-[980px] mx-auto px-5 sm:px-10 pt-5 pb-8">
          <nav className="meta-text mb-3">
            <Link href={eventiPathL(lang)} className="hover:text-[#0a7343]">{TE[lang].eventi}</Link> · <span>{a.archivio}</span>
          </nav>
          <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[45px] sm:leading-[55px] tracking-[-.02em] mt-2.5 mb-4">
            {TE[lang].archivio}
          </h1>
          <p className="font-sans text-[17px] sm:text-[19px] leading-[28px] text-corpo max-w-[720px]">
            {eventi.length > 0 ? <>{a.intro(eventi.length)}{calendario}.</> : <>{a.vuoto}{calendario}.</>}
          </p>
        </div>
      </div>

      <CorpoArchivio lang={lang} />
    </div>
  )
}

const TC: Record<Lang, { anni: string; eventi: (n: number) => string }> = {
  it: { anni: 'Anni dell’archivio', eventi: n => `${n} ${n === 1 ? 'evento' : 'eventi'}` },
  de: { anni: 'Jahre im Archiv', eventi: n => `${n} ${n === 1 ? 'Event' : 'Events'}` },
  fr: { anni: 'Années des archives', eventi: n => `${n} ${n === 1 ? 'événement' : 'événements'}` },
  en: { anni: 'Archive years', eventi: n => `${n} ${n === 1 ? 'event' : 'events'}` },
}

const Stella = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
)

/** Giorno e mese breve di una data YYYY-MM-DD, senza fuso orario. */
function giornoMese(iso: string | null, lang: Lang) {
  const m = (iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12))
  return { g: +m[3], mese: d.toLocaleDateString(LOCALE[lang], { month: 'short', timeZone: 'UTC' }).replace('.', '') }
}

// Card verticale «premium» dell'archivio (simulazione approvata da Cirano, 21.10.2026): foto piena
// 4:5, bollino con giorno e mese, titolo bianco sulla sfumatura, Media Partner con bordo dorato.
function CardArchivio({ e, lang }: { e: ReturnType<typeof eventiArchivio>[number]; lang: Lang }) {
  const ev = eventoInLingua(e, lang)
  const gm = giornoMese(e.date, lang)
  const luogo = [ev.venue, nomeCitta(ev.city, lang)].filter(Boolean).join(' · ')
  return (
    <Link href={eventoPathL(e.slug, lang)} className={`group relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-night text-white isolate ${e.mediaPartner ? 'ring-2 ring-[#d9a520]' : ''}`}>
      {ev.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...imgProps(ev.image, '(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw', [320, 480, 640, 800])} alt="" loading="lazy" decoding="async"
          style={stileFotoCentrata(ev.focus, 0.8)} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
      )}
      <span aria-hidden className="absolute inset-0 z-[1] bg-gradient-to-t from-black/90 via-black/20 via-55% to-transparent" />
      {gm && (
        <span className="absolute left-3 top-3 z-[2] min-w-[54px] rounded-xl bg-white px-2 pb-[5px] pt-1.5 text-center text-[#141414] shadow-[0_6px_18px_rgba(0,0,0,.25)]">
          <b className="block font-sans font-black text-[22px] leading-none tabular-nums">{gm.g}</b>
          <span className="mt-0.5 block font-sans text-[10.5px] font-bold uppercase tracking-[.12em] text-[#c8102e]">{gm.mese}</span>
        </span>
      )}
      {e.mediaPartner && (
        <span className="absolute right-3 top-3.5 z-[2] inline-flex items-center gap-1 rounded-full bg-gradient-to-br from-[#f7d774] to-[#d9a520] px-2.5 py-1.5 font-sans text-[10.5px] font-black uppercase tracking-[.1em] text-[#3d2a00]">
          <Stella /> Media Partner
        </span>
      )}
      <span className="absolute inset-x-3 bottom-3 z-[2] sm:inset-x-4 sm:bottom-4">
        {ev.category && <span className="block font-sans text-[11px] font-bold uppercase tracking-[.12em] text-[#ffb3bf]">{nomeCategoria(ev.category, lang)}</span>}
        <span className="mt-1 block font-sans text-[17px] font-black leading-[1.1] tracking-[-.02em] sm:text-[21px]">{ev.title}</span>
        {luogo && <span className="mt-1.5 block font-sans text-[13px] text-white/85">{luogo}</span>}
      </span>
    </Link>
  )
}

/** Gli eventi dell'archivio anno per anno: la pagina /eventi/archivio e, sotto il calendario, la pagina /eventi. */
export function CorpoArchivio({ lang = 'it', titoloAnno = 'h2' }: { lang?: Lang; titoloAnno?: 'h2' | 'h3' }) {
  const a = TA[lang]
  const c = TC[lang]
  const anni = perAnno(eventiArchivio(), a.senzaData)
  const H = titoloAnno
  const prefisso = 'archivio-'
  return (
    <div className="container-tt pb-16">
      <AnniArchivio anni={anni.map(([anno, l]) => ({ anno, n: l.length }))} etichetta={c.anni} prefisso={prefisso} />
      {anni.map(([anno, lista]) => (
        <section key={anno} id={`${prefisso}${anno}`} data-anno={anno} className="mt-11 scroll-mt-[calc(var(--hdr-h,64px)+76px)]">
          <div className="flex items-baseline gap-3.5 border-t-2 border-ink pt-3.5">
            <H className="font-sans font-black text-ink text-[40px] sm:text-[64px] leading-none tracking-[-.04em] tabular-nums">{anno}</H>
            <p className="font-sans text-[15px] text-meta">{c.eventi(lista.length)}</p>
          </div>
          {/* Gli eventi raccontati hanno la card con la foto; le altre date (dal 2008, importate
              da Base44) stanno in righe compatte: sono centinaia e con la foto la pagina peserebbe megabyte. */}
          {lista.some(e => !e.breve) && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-[18px] lg:grid-cols-4">
              {lista.filter(e => !e.breve).map(e => <CardArchivio key={e.slug} e={e} lang={lang} />)}
            </div>
          )}
          {lista.some(e => e.breve) && (
            <ul className="mt-5 grid gap-x-7 sm:grid-cols-2 lg:grid-cols-3">
              {/* le schede brevi esistono solo in italiano (schedaTradotta in SchedaEvento) */}
              {lista.filter(e => e.breve).map(e => {
                const gm = giornoMese(e.date, lang)
                return (
                  <li key={e.slug}>
                    <Link href={eventoPathL(e.slug, 'it')} className="group grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 border-b border-line py-3">
                      <span className="border-r border-line pr-2.5 text-center">
                        <b className="block font-sans text-[20px] font-black leading-none text-ink tabular-nums">{gm ? gm.g : ''}</b>
                        <span className="mt-[3px] block font-sans text-[10px] font-bold uppercase tracking-[.12em] text-[#c8102e] dark:text-primary">{gm ? gm.mese : ''}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-sans text-[15px] font-bold leading-[1.25] text-ink transition-colors group-hover:text-[#c8102e]">{e.title}</span>
                        <span className="mt-0.5 block font-sans text-[13px] text-meta">{[e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}
