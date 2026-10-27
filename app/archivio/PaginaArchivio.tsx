import Link from '@/components/Link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { anniArchivio, articoliAnno, MESI_L } from '@/lib/archivio'
import { fmtData, type Lang } from '@/lib/content'
import { alternatesLingue } from '@/lib/seo'

// Archivio nelle quattro lingue: /archivio (tutte le lingue), /de|fr|en/archivio (solo gli
// articoli di quella lingua). Le pagine d'anno esistono in una lingua solo se quell'anno ha
// articoli in quella lingua (generateStaticParams di ogni app/<lang>/archivio/[anno]).
const B = 'https://www.tuttoitalia.ch'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
// numeri con l'apostrofo (1'234) nelle versioni tradotte
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'")

const T: Record<Lang, {
  titolo: string; descr: string; intro: string; nArt: (n: number) => string; tutti: string
  titoloAnno: (a: string) => string; descrAnno: (a: string) => string; az: string
}> = {
  it: {
    titolo: 'Archivio',
    descr: 'Tutti gli articoli di tuttoItalia.ch anno per anno in italiano, tedesco, francese e inglese. Con l’indice di tutti gli argomenti dalla A alla Z.',
    intro: 'Tutti gli articoli pubblicati da tuttoItalia.ch, anno per anno, nelle quattro lingue del sito.',
    nArt: n => `${n} articoli`,
    tutti: 'Tutti gli argomenti dalla A alla Z',
    titoloAnno: a => `Archivio ${a}`,
    descrAnno: a => `Tutti gli articoli pubblicati da tuttoItalia.ch nel ${a}, mese per mese.`,
    az: 'Argomenti A-Z',
  },
  de: {
    titolo: 'Archiv',
    descr: 'Alle Artikel von tuttoItalia.ch auf Deutsch Jahr für Jahr sowie das Verzeichnis aller Themen von A bis Z.',
    intro: 'Alle Artikel, die tuttoItalia.ch auf Deutsch veröffentlicht hat, Jahr für Jahr.',
    nArt: n => `${num(n)} Artikel`,
    tutti: 'Alle Themen von A bis Z',
    titoloAnno: a => `Archiv ${a}`,
    descrAnno: a => `Alle Artikel, die tuttoItalia.ch ${a} auf Deutsch veröffentlicht hat, Monat für Monat.`,
    az: 'Themen A-Z',
  },
  fr: {
    titolo: 'Archives',
    descr: 'Tous les articles de tuttoItalia.ch en français année par année ainsi que l’index de tous les sujets de A à Z.',
    intro: 'Tous les articles publiés en français par tuttoItalia.ch, année par année.',
    nArt: n => `${num(n)} ${n === 1 ? 'article' : 'articles'}`,
    tutti: 'Tous les sujets de A à Z',
    titoloAnno: a => `Archives ${a}`,
    descrAnno: a => `Tous les articles publiés en français par tuttoItalia.ch en ${a}, mois par mois.`,
    az: 'Sujets A-Z',
  },
  en: {
    titolo: 'Archive',
    descr: 'All English articles from tuttoItalia.ch year by year, plus the index of all topics from A to Z.',
    intro: 'All articles published in English by tuttoItalia.ch, year by year.',
    nArt: n => `${num(n)} ${n === 1 ? 'article' : 'articles'}`,
    tutti: 'All topics from A to Z',
    titoloAnno: a => `Archive ${a}`,
    descrAnno: a => `All articles published in English by tuttoItalia.ch in ${a}, month by month.`,
    az: 'Topics A-Z',
  },
}

const LINGUE: Lang[] = ['it', 'de', 'fr', 'en']
// Nella versione italiana l'archivio raccoglie tutte le lingue; nelle altre solo la propria.
const filtro = (lang: Lang) => (lang === 'it' ? undefined : lang)

export function metaArchivio(lang: Lang): Metadata {
  return { title: T[lang].titolo, description: T[lang].descr, alternates: alternatesLingue('/archivio', lang) }
}

export function anniParams(lang: Lang) {
  return anniArchivio(filtro(lang)).map(({ anno }) => ({ anno }))
}

// hreflang della pagina d'anno: solo le lingue in cui quell'anno esiste davvero.
export function metaAnno(lang: Lang, anno: string): Metadata {
  const url = (l: Lang) => `${B}${PREF[l]}/archivio/${anno}`
  const esiste = (l: Lang) => anniArchivio(filtro(l)).some(x => x.anno === anno)
  const languages: Record<string, string> = {}
  for (const l of LINGUE) if (esiste(l)) languages[l === 'en' ? 'en' : `${l}-CH`] = url(l)
  if (esiste('it')) languages['x-default'] = url('it')
  return {
    title: T[lang].titoloAnno(anno),
    description: T[lang].descrAnno(anno),
    alternates: { canonical: url(lang), languages },
  }
}

export default function PaginaArchivio({ lang }: { lang: Lang }) {
  const t = T[lang]
  const anni = anniArchivio(filtro(lang))
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{t.titolo}</h1></div>
      <p className="font-sans text-[16px] leading-[24px] text-corpo mt-6">{t.intro}</p>
      <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {anni.map(({ anno, n }) => (
          <li key={anno}>
            <Link href={`${PREF[lang]}/archivio/${anno}`} className="block border border-line px-4 py-3 hover:border-primary hover:text-primary transition-colors">
              <span className="font-cooper font-semibold text-[22px]">{anno}</span>
              <span className="meta-text block">{t.nArt(n)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        <Link href={`${PREF[lang]}/tags`} className="font-cooper font-semibold text-[20px] hover:text-primary">{t.tutti}</Link>
      </p>
    </div>
  )
}

export function PaginaAnno({ lang, anno }: { lang: Lang; anno: string }) {
  const t = T[lang]
  const mesi = articoliAnno(anno, filtro(lang))
  if (!mesi.length) notFound()
  const anni = anniArchivio(filtro(lang))
  return (
    <div className="container-tt py-10 max-w-3xl">
      <p className="meta-text"><Link href={`${PREF[lang]}/archivio`} className="hover:text-primary">{t.titolo}</Link></p>
      <div className="bordered-title mt-2"><h1 className="bt-heading text-[26px]">{t.titoloAnno(anno)}</h1></div>
      {mesi.map(({ mese, arts }) => (
        <section key={mese} className="mt-8">
          <h2 className="font-cooper font-semibold text-[22px] border-b border-line pb-1">{MESI_L[lang][mese]} {anno}</h2>
          <ul className="mt-3 space-y-2">
            {arts.map(a => (
              <li key={a.id} className="font-sans text-[16px] leading-[22px]">
                {/* la sigla della lingua serve solo nell'archivio italiano, che le raccoglie tutte */}
                {lang === 'it' && <span className="meta-text mr-2 uppercase">{a.lang}</span>}
                <Link href={`/news/${a.slug}`} className="text-ink hover:text-primary">{a.title}</Link>
                <span className="meta-text ml-2">{fmtData(a.date, a.lang)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <nav className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-6">
        {anni.map(x => x.anno === anno
          ? <span key={x.anno} className="font-cooper font-semibold">{x.anno}</span>
          : <Link key={x.anno} href={`${PREF[lang]}/archivio/${x.anno}`} className="font-cooper hover:text-primary">{x.anno}</Link>)}
        <Link href={`${PREF[lang]}/tags`} className="font-cooper hover:text-primary ml-auto">{t.az}</Link>
      </nav>
    </div>
  )
}
