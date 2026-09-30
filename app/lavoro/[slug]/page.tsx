import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Dettaglio from '@/components/lavoro/Dettaglio'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import { offerteStatiche, offertaPerSlug } from '@/lib/lavoro-dati'
import { blocchiDescrizione, TL, type Offerta } from '@/lib/lavoro'
import type { Lang } from '@/lib/i18n'

const B = 'https://www.tuttoitalia.ch'
// Segnaposto quando non c'è ancora nessuna offerta: l'export statico vuole almeno un percorso.
const VUOTO = 'nessuna-offerta'

export const dynamicParams = false
export function generateStaticParams() {
  const tutte = offerteStatiche()
  return tutte.length ? tutte.map(o => ({ slug: o.slug })) : [{ slug: VUOTO }]
}

const lingua = (l: string): Lang => (l === 'de' || l === 'fr' || l === 'en' ? l : 'it')

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const o = offertaPerSlug(slug)
  if (!o) return { robots: { index: false } }
  const luogo = [o.localita, o.cantone].filter(Boolean).join(', ')
  const titolo = `${o.titolo} · ${o.azienda}${luogo ? ` · ${luogo}` : ''}`
  const descr = (o.descrizione || '').replace(/\s+/g, ' ').slice(0, 155)
  return {
    title: titolo.slice(0, 70),
    description: descr,
    alternates: { canonical: `${B}/lavoro/${o.slug}` },
    ...(LAVORO_PUBBLICO ? {} : { robots: { index: false } }),
    openGraph: { title: titolo, description: descr, url: `${B}/lavoro/${o.slug}`, type: 'website', ...(o.logo ? { images: [o.logo] } : {}) },
  }
}

const TIPO_IMPIEGO: Record<string, string> = { fisso: 'FULL_TIME', temporaneo: 'TEMPORARY', stagionale: 'TEMPORARY', apprendistato: 'INTERN', stage: 'INTERN', freelance: 'CONTRACTOR' }
const UNITA: Record<string, string> = { mese: 'MONTH', ora: 'HOUR', anno: 'YEAR' }

/** Dati strutturati per Google for Jobs (https://developers.google.com/search/docs/appearance/structured-data/job-posting). */
function jobPosting(o: Offerta) {
  const esc = (s: string) => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))
  const html = blocchiDescrizione(o.descrizione || '').map(b => b.t === 'p' ? `<p>${esc(b.v)}</p>` : `<ul>${b.v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')
  const tipi = new Set<string>()
  if (o.contratto && TIPO_IMPIEGO[o.contratto]) tipi.add(TIPO_IMPIEGO[o.contratto])
  const max = o.perc_max ?? o.perc_min
  if (max) tipi.add(max >= 90 ? 'FULL_TIME' : 'PART_TIME')
  const stip = o.stip_min || o.stip_max
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: o.titolo,
    description: html || esc(o.titolo),
    identifier: { '@type': 'PropertyValue', name: 'tuttoItalia.ch', value: o.id },
    datePosted: o.pubblicato_at,
    ...(o.scade_at ? { validThrough: o.scade_at } : {}),
    ...(tipi.size ? { employmentType: [...tipi] } : {}),
    hiringOrganization: { '@type': 'Organization', name: o.azienda, ...(o.azienda_sito ? { sameAs: o.azienda_sito } : {}), ...(o.logo ? { logo: o.logo } : {}) },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', ...(o.localita ? { addressLocality: o.localita } : {}), ...(o.cantone ? { addressRegion: o.cantone } : {}), addressCountry: 'CH' } },
    ...(stip ? { baseSalary: { '@type': 'MonetaryAmount', currency: 'CHF', value: { '@type': 'QuantitativeValue', ...(o.stip_min && o.stip_max && o.stip_min !== o.stip_max ? { minValue: o.stip_min, maxValue: o.stip_max } : { value: stip }), unitText: UNITA[o.stip_unita] || 'MONTH' } } } : {}),
    ...(o.inizio && o.inizio !== 'subito' ? { jobStartDate: o.inizio } : {}),
    ...(o.lingue?.length ? { qualifications: o.lingue.map(l => TL.it.lingue[l]).join(', ') } : {}),
    directApply: o.candidatura.modo === 'tuttoitalia',
    url: `${B}/lavoro/${o.slug}`,
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const o = offertaPerSlug(slug)
  if (!o) notFound()
  const ld = jobPosting(o)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <Dettaglio lang={lingua(o.lang)} iniziale={o} />
    </>
  )
}
