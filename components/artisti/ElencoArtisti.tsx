import Link from '@/components/Link'
import type { Metadata } from 'next'
import type { Lang } from '@/lib/i18n'
import { fmtData } from '@/lib/content'
import { EVENTI_BASE } from '@/lib/eventi'
import { elencoArtisti, type VoceArtista } from '@/lib/artista-evento'
import { TE, OG_LOCALE, alternatesArtisti, artistiPathL, artistiUrlL, eventiPathL, eventiUrlL, dataEv, nomeCittaFiltro } from '@/lib/eventi-i18n'
import { imgProps } from '@/lib/img'
import { TA } from './testi-artisti'

// Elenco degli artisti del gestionale: /artisti e /de|fr|en/artisti. Una card per artista con
// il numero di date in programma e la prossima data (in Svizzera, se ce n'e' una).

const dataL = (d: string | null, lang: Lang) => (lang === 'it' ? fmtData(d, 'it') : dataEv(d, lang))

function voci(): VoceArtista[] {
  try { return elencoArtisti() } catch { return [] }
}

export function metadataElencoArtisti(lang: Lang = 'it'): Metadata {
  const ta = TA[lang]
  const title = ta.titoloElenco
  const description = ta.metaElenco
  const img = `${EVENTI_BASE}/eventi-svizzera.jpg`
  return {
    title,
    description,
    alternates: alternatesArtisti(lang),
    robots: voci().length ? { index: true, follow: true, 'max-image-preview': 'large' } : { index: false, follow: true },
    openGraph: { title, description, url: artistiUrlL(lang), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang], images: [img] },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  }
}

function Riga({ v, lang }: { v: VoceArtista; lang: Lang }) {
  const ta = TA[lang]
  const r = v.svizzera || v.prossima
  const testoData = !r ? ta.nessunaData
    : v.svizzera ? ta.inSvizzera(dataL(r.data, lang), nomeCittaFiltro(r.citta, lang))
    : ta.prossima(dataL(r.data, lang), nomeCittaFiltro(r.citta, lang))
  return (
    <Link href={artistiPathL(lang, `/${v.slug}`)} className="group block">
      <div className="aspect-[4/3] bg-line overflow-hidden rounded-xl">
        {v.foto
          /* eslint-disable-next-line @next/next/no-img-element */
          ? <img {...imgProps(v.foto, '(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw', [320, 480, 640])} alt={v.nome} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full grid place-items-center bg-[linear-gradient(135deg,#1aa06a,#0a7343)] font-cooper font-bold text-white text-[44px]">{v.nome.charAt(0)}</div>}
      </div>
      <p className="card-title mt-3 group-hover:text-primary">{v.nome}</p>
      <p className="font-sans text-[15px] leading-[22px] text-corpo mt-1">{v.date ? ta.date(v.date) : ta.nessunaData}</p>
      {r && <p className="font-sans text-[15px] leading-[22px] text-ink font-semibold mt-0.5">{testoData}</p>}
    </Link>
  )
}

export default function ElencoArtisti({ lang = 'it' }: { lang?: Lang }) {
  const t = TE[lang]
  const ta = TA[lang]
  const elenco = voci()
  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.eventi, item: eventiUrlL(lang) },
        { '@type': 'ListItem', position: 2, name: ta.artisti, item: artistiUrlL(lang) },
      ],
    },
    ...(elenco.length ? [{
      '@context': 'https://schema.org', '@type': 'ItemList', name: ta.titoloElenco, numberOfItems: elenco.length,
      itemListElement: elenco.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: artistiUrlL(lang, `/${v.slug}`), name: v.nome })),
    }] : []),
  ]

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />
      <div className="bg-[linear-gradient(135deg,#1aa06a,#0a7343)]">
        <div className="container-tt py-10 sm:py-14">
          <nav aria-label={t.percorso} className="text-white/80 font-sans text-[14px] mb-3">
            <Link href={eventiPathL(lang)} className="hover:text-white">{t.eventi}</Link>
          </nav>
          <h1 className="font-cooper font-bold text-white text-[30px] leading-9 sm:text-[44px] sm:leading-[52px] tracking-[-.02em]">{ta.titoloElenco}</h1>
          <p className="font-sans text-white text-[16px] sm:text-[18px] leading-[26px] mt-3 max-w-[760px]">{ta.introElenco}</p>
        </div>
      </div>

      <div className="container-tt py-10 mb-6">
        {elenco.length
          ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-10">
              {elenco.map(v => <Riga key={v.slug} v={v} lang={lang} />)}
            </div>
          )
          : <p className="font-sans text-[17px] leading-[28px] text-corpo">{ta.nessunArtista}</p>}
      </div>
    </div>
  )
}
