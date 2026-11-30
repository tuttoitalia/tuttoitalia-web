import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Lang } from '@/lib/i18n'
import { fmtData } from '@/lib/content'
import { eventoInLingua, schedaTradotta, EVENTI_BASE } from '@/lib/eventi'
import { schedaArtista, slugArtisti, datePassateTour, articoliInLingua, type SchedaArtista } from '@/lib/artista-evento'
import { slugTappa } from '@/lib/tappe'
import {
  TE, OG_LOCALE, alternatesArtisti, artistiPathL, artistiUrlL, eventiPathL, eventiUrlL, dataEv, nomeCittaFiltro,
} from '@/lib/eventi-i18n'
import { imgProps } from '@/lib/img'
import EventoCard from '@/components/EventoCard'
import CalendarioDate from '@/components/evento/CalendarioDate'
import ArticoliArtista from '@/components/evento/ArticoliArtista'
import GallerieArtista from '@/components/evento/GallerieArtista'
import AvvisoTour from './AvvisoTour'
import { IcFreccia } from '@/components/evento/Icone'
import { TA } from './testi-artisti'

// Pagina di un artista del gestionale: /artisti/<slug> e /de|fr|en/artisti/<slug>.
// Sempre online, anche senza date: il calendario del tour (tutte le date nel mondo), gli eventi
// di Tuttoitalia, gli articoli e le gallerie. Le rotte in app/ sono solo il punto d'ingresso.

const dataL = (d: string | null, lang: Lang) => (lang === 'it' ? fmtData(d, 'it') : dataEv(d, lang))
const oggiIso = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
const DATE_SVOLTE: Record<Lang, string> = { it: 'Date già svolte', de: 'Bereits gespielte Daten', fr: 'Dates déjà passées', en: 'Past dates' }

// date in programma: quelle annullate restano in tabella ma non si contano
const attive = (a: SchedaArtista) => a.date.filter(r => r.stato !== 'annullata').length

export function paramsArtista() {
  const l = slugArtisti().map(slug => ({ slug }))
  return l.length ? l : [{ slug: 'nessuno' }] // export statico: almeno una pagina per rotta
}

function dati(slug: string): SchedaArtista | null {
  // un'anagrafica scritta male non deve fermare la build delle altre pagine
  try { return schedaArtista(slug, { maxArticoli: 12 }) } catch { return null }
}

export function metadataArtista(slug: string, lang: Lang = 'it'): Metadata {
  const a = dati(slug)
  const ta = TA[lang]
  if (!a) return { title: ta.artisti }
  const anno = (a.date[0]?.data || oggiIso()).slice(0, 4)
  const title = ta.metaTitolo(a.nome, anno)
  const description = attive(a) ? ta.metaDescr(a.nome, attive(a)) : ta.metaDescrVuota(a.nome)
  // senza date ne' articoli la pagina non ha niente da offrire a chi arriva da Google: online, fuori dall'indice
  const vuota = !a.date.length && !a.articoliTotale && !a.passati.length
  const img = a.foto || `${EVENTI_BASE}/eventi-svizzera.jpg`
  return {
    title,
    description,
    keywords: [a.nome, `${a.nome} tour ${anno}`, `${a.nome} ${TE[lang].eventi.toLowerCase()}`, ta.artisti],
    alternates: alternatesArtisti(lang, `/${a.slug}`),
    robots: vuota ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: { title, description, url: artistiUrlL(lang, `/${a.slug}`), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang], images: [img] },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  }
}

export default function PaginaArtista({ slug, lang = 'it' }: { slug: string; lang?: Lang }) {
  const a = dati(slug)
  if (!a) notFound()
  const t = TE[lang]
  const ta = TA[lang]
  const oggi = oggiIso()
  const aggiornato = dataL(oggi, lang)
  let passateTour: ReturnType<typeof datePassateTour> = []
  try { passateTour = datePassateTour(a.slug).slice(0, 30) } catch { passateTour = [] }
  // le schede d'archivio "brevi" esistono solo in italiano
  const passati = a.passati.filter(e => lang === 'it' || schedaTradotta(e)).slice(0, 8).map(e => eventoInLingua(e, lang))
  const eventi = a.eventi.map(e => eventoInLingua(e, lang))
  const svizzera = a.date.find(r => r.paese === 'Svizzera' && r.stato !== 'annullata')
  // nelle pagine tradotte la traduzione dell'articolo, se c'e' (prima tutti i link andavano all'italiano, 30.11.2026)
  const articoli = articoliInLingua(a.articoli, lang).map(x => ({
    slug: x.slug, title: x.title, thumb: x.thumb || x.image || null, data: dataL(x.date, lang),
    rubrica: (x.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim(),
  }))
  const gallerie = a.gallerie.map(g => ({ slug: g.slug, title: g.title, data: dataL(g.date, lang), count: g.count, images: g.images.slice(0, 40) }))

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.eventi, item: eventiUrlL(lang) },
      { '@type': 'ListItem', position: 2, name: ta.artisti, item: artistiUrlL(lang) },
      { '@type': 'ListItem', position: 3, name: a.nome, item: artistiUrlL(lang, `/${a.slug}`) },
    ],
  }

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />

      {/* ===== Testata ===== */}
      <div className="bg-[linear-gradient(135deg,#1aa06a,#0a7343)]">
        <div className="container-tt py-10 sm:py-14 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-center">
          <div className="min-w-0">
            <nav aria-label={t.percorso} className="text-white/80 font-sans text-[14px] mb-3 flex flex-wrap items-center gap-1.5">
              <Link href={eventiPathL(lang)} className="hover:text-white">{t.eventi}</Link>
              <span aria-hidden>·</span>
              <Link href={artistiPathL(lang)} className="hover:text-white">{ta.artisti}</Link>
            </nav>
            <h1 className="font-cooper font-bold text-white text-[34px] leading-[40px] sm:text-[52px] sm:leading-[58px] tracking-[-.02em]">{a.nome}</h1>
            <p className="font-sans text-white text-[17px] sm:text-[19px] leading-[28px] mt-3">
              {attive(a) ? ta.sottotitolo(attive(a)) : ta.nessunaData}
            </p>
            {svizzera && (
              <p className="font-sans text-white/90 text-[16px] leading-[26px] mt-1">
                {ta.inSvizzera(dataL(svizzera.data, lang), nomeCittaFiltro(svizzera.citta, lang))}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {a.date.length > 0 && (
                <a href="#date" className="inline-flex items-center h-[44px] px-5 rounded-full bg-white text-[#0a7343] font-sans font-bold text-[15px] hover:bg-white/90">
                  {t.prossimeDate(a.nome)}
                </a>
              )}
              {a.sitoWeb && (
                <a href={a.sitoWeb} target="_blank" rel="noopener noreferrer nofollow"
                  className="inline-flex items-center h-[44px] px-5 rounded-full border-[1.5px] border-white text-white font-sans font-bold text-[15px] hover:bg-white/10">
                  {ta.sitoUfficiale}
                </a>
              )}
            </div>
          </div>
          {a.foto && (
            <div className="aspect-[4/3] md:aspect-square overflow-hidden rounded-2xl bg-white/10 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(a.foto, '(min-width: 768px) 360px, 100vw', [480, 640, 960])} alt={a.nome} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </div>

      <div className="container-tt">
        {a.tour && (a.tour.nome || a.tour.descrizione) && (
          <section className="pt-10 max-w-[760px]">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-wide text-[#0a7343] dark:text-[rgb(var(--ev-verde))]">{ta.tourInCorso}</p>
            {a.tour.nome && <h2 className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em] mt-1">{a.tour.nome}</h2>}
            {a.tour.descrizione && <p className="font-sans text-[17px] leading-[28px] text-corpo mt-3">{a.tour.descrizione}</p>}
          </section>
        )}

        {/* avviso per citta' o paese: le citta' svizzere del tour sono le prime proposte */}
        <AvvisoTour artista={a.nome} lang={lang}
          cittaTour={[...new Set(a.date.filter(r => r.paese === 'Svizzera').map(r => nomeCittaFiltro(r.citta, 'it')))]} />

        {a.date.length > 0
          ? <CalendarioDate nome={a.nome} righe={a.date} aggiornato={aggiornato} sitoWeb={a.sitoWeb} lang={lang} artistaSlug={a.slug} />
          : (
            <section id="date" className="mt-14">
              <div className="bordered-title"><h2 className="bt-heading">{t.prossimeDate(a.nome)}</h2></div>
              <p className="font-sans text-[17px] leading-[28px] text-corpo max-w-[760px]">{ta.senzaDate(a.nome)}</p>
            </section>
          )}

        {/* Date del tour gia' svolte: le loro pagine restano online come archivio (lib/tappe.ts) */}
        {passateTour.length > 0 && (
          <section className="mt-14" aria-labelledby="art-passate">
            <div className="bordered-title"><h2 id="art-passate" className="bt-heading">{DATE_SVOLTE[lang]}</h2></div>
            <ul className="divide-y divide-line border-y border-line max-w-[900px]">
              {passateTour.map(r => (
                <li key={`${r.data}-${r.citta}`}>
                  <Link href={artistiPathL(lang, `/${a.slug}/${slugTappa(r)}`)} className="flex flex-wrap items-center justify-between gap-2 py-3 font-sans text-[15px] hover:text-primary">
                    <span><b className="text-ink">{nomeCittaFiltro(r.citta, lang)}</b>{r.venue ? <span className="text-corpo"> · {r.venue}</span> : null}</span>
                    <span className="text-meta">{dataEv(r.data, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {eventi.length > 0 && (
          <section className="mt-14">
            <div className="bordered-title"><h2 className="bt-heading">{ta.eventiTuttoitalia(a.nome)}</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
              {eventi.map(e => <EventoCard key={e.id} e={e} lang={lang} />)}
            </div>
          </section>
        )}

        <ArticoliArtista nome={a.nome} articoli={articoli} totale={a.articoliTotale} tagSlug={a.tagSlug} lang={lang} />
        {gallerie.length > 0 && <div className="mt-2"><GallerieArtista nome={a.nome} gallerie={gallerie} lang={lang} /></div>}

        {passati.length > 0 && (
          <section className="mt-14">
            <div className="bordered-title"><h2 className="bt-heading">{ta.giaPassati(a.nome)}</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
              {passati.map(e => <EventoCard key={e.id} e={e} lang={lang} />)}
            </div>
          </section>
        )}

        <div className="mt-14 mb-12 pt-8 border-t-[1.5px] border-[rgb(var(--hairline))]">
          <Link href={artistiPathL(lang)} className="inline-flex items-center gap-2 font-sans font-bold text-[15px] text-ink hover:text-[#0a7343]">
            <IcFreccia size={15} verso="sinistra" /> {ta.tuttiGliArtisti}
          </Link>
        </div>
      </div>
    </div>
  )
}
