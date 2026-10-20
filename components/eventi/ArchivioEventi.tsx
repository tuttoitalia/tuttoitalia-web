import Link from 'next/link'
import type { Metadata } from 'next'
import { eventiArchivio, EVENTI_BASE } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { TE, OG_LOCALE, LOCALE, alternatesEventi, eventiPathL, eventiUrlL, eventoPathL, nomeCitta } from '@/lib/eventi-i18n'
import EventoCard from '@/components/EventoCard'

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
      title: a.og, description: a.ogDesc, url: eventiUrlL(lang, '/archivio'), type: 'website', siteName: 'TuttoItalia',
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

/** Gli eventi dell'archivio anno per anno: la pagina /eventi/archivio e, sotto il calendario, la pagina /eventi. */
export function CorpoArchivio({ lang = 'it', titoloAnno = 'h2' }: { lang?: Lang; titoloAnno?: 'h2' | 'h3' }) {
  const a = TA[lang]
  const anni = perAnno(eventiArchivio(), a.senzaData)
  const H = titoloAnno
  return (
      <div className="container-tt pb-16">
        {anni.map(([anno, lista]) => (
          <section key={anno} className="pt-10">
            <H className="font-cooper font-semibold text-ink text-[22px] sm:text-[26px] mb-5">{anno}</H>
            {/* Gli eventi raccontati hanno la card con la foto; le altre date (dal 2008,
                importate da Base44) stanno in un elenco compatto: sono centinaia e con la
                foto la pagina peserebbe megabyte. */}
            {lista.some(e => !e.breve) && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-[36px]">
                {lista.filter(e => !e.breve).map(e => <EventoCard key={e.slug} e={e} lang={lang} />)}
              </div>
            )}
            {lista.some(e => e.breve) && (
              <ul className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 ${lista.some(e => !e.breve) ? 'mt-8' : ''}`}>
                {/* le schede brevi esistono solo in italiano (schedaTradotta in SchedaEvento) */}
                {lista.filter(e => e.breve).map(e => (
                  <li key={e.slug} className="border-b border-line py-2.5">
                    <Link href={eventoPathL(e.slug, 'it')} className="group block">
                      <span className="block font-sans font-semibold text-[15px] text-ink group-hover:text-[#0a7343] transition-colors">{e.title}</span>
                      <span className="block font-sans text-[13px] text-corpo">
                        {[e.date ? new Date(e.date + 'T00:00:00').toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long' }) : '', e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
  )
}
