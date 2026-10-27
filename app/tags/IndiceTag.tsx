import Link from '@/components/Link'
import type { Metadata } from 'next'
import { tagIndice } from '@/lib/archivio'
import type { Lang } from '@/lib/content'
import { alternatesLingue } from '@/lib/seo'

// Indice A-Z degli argomenti nelle quattro lingue: /tags (tutti i tag indicizzabili) e
// /de|fr|en/tags (solo i tag degli articoli in quella lingua). Le pagine dei tag restano
// /tags/<slug>, comuni alle lingue (la lingua della pagina la decide app/tags/[slug]).
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

const T: Record<Lang, { titolo: string; descr: string; archivio: string }> = {
  it: {
    titolo: 'Argomenti dalla A alla Z',
    descr: 'Tutti gli argomenti di tuttoItalia.ch: artisti, città, eventi, aziende e temi della comunità italiana in Svizzera.',
    archivio: 'Archivio',
  },
  de: {
    titolo: 'Themen von A bis Z',
    descr: 'Alle Themen von tuttoItalia.ch auf Deutsch: Künstler, Städte, Events, Unternehmen und Themen der italienischen Gemeinschaft in der Schweiz.',
    archivio: 'Archiv',
  },
  fr: {
    titolo: 'Sujets de A à Z',
    descr: 'Tous les sujets de tuttoItalia.ch en français : artistes, villes, événements, entreprises et thèmes de la communauté italienne en Suisse.',
    archivio: 'Archives',
  },
  en: {
    titolo: 'Topics from A to Z',
    descr: 'All topics covered by tuttoItalia.ch in English: artists, cities, events, companies and themes of the Italian community in Switzerland.',
    archivio: 'Archive',
  },
}

export function metaIndiceTag(lang: Lang): Metadata {
  return { title: T[lang].titolo, description: T[lang].descr, alternates: alternatesLingue('/tags', lang) }
}

export default function IndiceTag({ lang }: { lang: Lang }) {
  const t = T[lang]
  // In italiano l'indice resta quello di sempre (tutti i tag); nelle altre lingue solo i propri.
  const gruppi = tagIndice(lang === 'it' ? undefined : lang)
  return (
    <div className="container-tt py-10">
      <p className="meta-text"><Link href={`${PREF[lang]}/archivio`} className="hover:text-primary">{t.archivio}</Link></p>
      <div className="bordered-title mt-2"><h1 className="bt-heading text-[26px]">{t.titolo}</h1></div>
      <nav className="mt-6 flex flex-wrap gap-x-3 gap-y-1">
        {gruppi.map(g => <a key={g.lettera} href={`#lettera-${g.lettera === '#' ? 'altro' : g.lettera}`} className="font-cooper font-semibold hover:text-primary">{g.lettera}</a>)}
      </nav>
      {gruppi.map(g => (
        <section key={g.lettera} id={`lettera-${g.lettera === '#' ? 'altro' : g.lettera}`} className="mt-8">
          <h2 className="font-cooper font-semibold text-[22px] border-b border-line pb-1">{g.lettera}</h2>
          <ul className="mt-3 columns-1 sm:columns-2 lg:columns-3 gap-6">
            {g.tags.map(x => (
              <li key={x.slug} className="font-sans text-[15px] leading-[26px] break-inside-avoid">
                <Link href={`/tags/${x.slug}`} className="text-ink hover:text-primary">{x.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
