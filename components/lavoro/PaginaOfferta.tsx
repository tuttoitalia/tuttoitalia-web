// Pagina statica di un'offerta di lavoro nelle quattro lingue del sito:
// /lavoro/<slug> (italiano), /de/lavoro/<slug>, /fr/lavoro/<slug>, /en/lavoro/<slug>.
// Le scritte fisse sono nella lingua della pagina (Dettaglio.tsx, lib/lavoro.ts); titolo e
// descrizione dell'annuncio sono tradotti al build (scripts/traduci-lavoro.mjs, offertaInLingua).
// Se una traduzione manca, la pagina mostra il testo originale e non si fa indicizzare:
// per Google contano solo le versioni davvero nella lingua della pagina. Componente server.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Dettaglio from '@/components/lavoro/Dettaglio'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import { offerteStatiche, offerteLista, offertaPerSlug, offertaInLingua, offertaTradotta, lingueOfferta, urlOfferta } from '@/lib/lavoro-dati'
import { linguaOfferta } from '@/lib/lavoro-impronta.mjs'
import { TL, type Offerta } from '@/lib/lavoro'
import { blocchiMarkdown, senzaAsterischi } from '@/components/lavoro/DescrizioneOfferta'
import type { Lang } from '@/lib/i18n'

// Segnaposto quando non c'è ancora nessuna offerta: l'export statico vuole almeno un percorso.
const VUOTO = 'nessuna-offerta'
const HREFLANG: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

export function parametriOfferte() {
  const tutte = offerteStatiche()
  return tutte.length ? tutte.map(o => ({ slug: o.slug })) : [{ slug: VUOTO }]
}

export function metadataOfferta(slug: string, lang: Lang): Metadata {
  const base = offertaPerSlug(slug)
  if (!base) return { robots: { index: false } }
  const o = offertaInLingua(base, lang)
  const luogo = [o.localita, o.cantone].filter(Boolean).join(', ')
  const titolo = `${o.titolo} · ${o.azienda}${luogo ? ` · ${luogo}` : ''}`
  const descr = senzaAsterischi(o.descrizione || '').replace(/\s+/g, ' ').slice(0, 155)
  const lingue = lingueOfferta(base)
  const tradotta = lingue.includes(lang)
  // x-default: la versione italiana se c'è, altrimenti quella nella lingua originale
  const xDef = lingue.includes('it') ? 'it' : linguaOfferta(base) as Lang
  const languages: Record<string, string> = Object.fromEntries(lingue.map(l => [HREFLANG[l], urlOfferta(base.slug, l)]))
  languages['x-default'] = urlOfferta(base.slug, xDef)
  const url = urlOfferta(base.slug, lang)
  return {
    title: titolo.slice(0, 70),
    description: descr,
    alternates: { canonical: url, languages },
    ...(LAVORO_PUBBLICO && tradotta ? {} : { robots: { index: false } }),
    openGraph: { title: titolo, description: descr, url, type: 'website', ...(o.logo ? { images: [o.logo] } : {}) },
  }
}

const TIPO_IMPIEGO: Record<string, string> = { fisso: 'FULL_TIME', temporaneo: 'TEMPORARY', stagionale: 'TEMPORARY', apprendistato: 'INTERN', stage: 'INTERN', freelance: 'CONTRACTOR' }
const UNITA: Record<string, string> = { mese: 'MONTH', ora: 'HOUR', anno: 'YEAR' }

/** Dati strutturati per Google for Jobs (https://developers.google.com/search/docs/appearance/structured-data/job-posting), nella lingua della pagina. */
function jobPosting(o: Offerta, lang: Lang) {
  const esc = (s: string) => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))
  const html = blocchiMarkdown(o.descrizione || '').map(b => b.t === 'h' ? `<p><strong>${esc(b.v)}</strong></p>` : b.t === 'p' ? `<p>${esc(senzaAsterischi(b.v))}</p>` : `<ul>${b.v.map(x => `<li>${esc(senzaAsterischi(x))}</li>`).join('')}</ul>`).join('')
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
    ...(o.lingue?.length ? { qualifications: o.lingue.map(l => TL[lang].lingue[l] || l).join(', ') } : {}),
    directApply: o.candidatura.modo === 'tuttoitalia',
    url: urlOfferta(o.slug, lang),
  }
}

/** Altre offerte della bacheca nella stessa località (poi stesso cantone), ancora aperte al build, coi titoli nella lingua della pagina. */
function offerteVicine(o: Offerta, lang: Lang): Offerta[] {
  const ora = Date.now()
  const punti = (x: Offerta) => (o.localita && x.localita && x.localita.toLowerCase() === o.localita.toLowerCase() ? 2 : 0) + (o.cantone && x.cantone === o.cantone ? 1 : 0)
  return offerteLista(lang)
    .filter(x => x.id !== o.id && x.slug && (!x.scade_at || new Date(x.scade_at).getTime() > ora) && punti(x) > 0)
    .sort((a, b) => punti(b) - punti(a) || (b.pubblicato_at || '').localeCompare(a.pubblicato_at || ''))
    .slice(0, 3)
}

export default function PaginaOfferta({ slug, lang }: { slug: string; lang: Lang }) {
  const base = offertaPerSlug(slug)
  if (!base) notFound()
  const o = offertaInLingua(base, lang)
  // JobPosting solo dove il testo è nella lingua della pagina: niente doppioni non tradotti per Google
  const ld = offertaTradotta(base, lang) ? jobPosting(o, lang) : null
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
      <Dettaglio lang={lang} iniziale={o} vicine={offerteVicine(o, lang)} />
    </>
  )
}
