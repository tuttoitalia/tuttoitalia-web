// Elenco dei concorsi, in tutte le lingue: /concorsi, /wettbewerbe, /concours, /contests (le rotte in app/ sono solo ingressi).
import Link from 'next/link'
import type { Metadata } from 'next'
import { concorsiAttivi, concorsiTerminati, faseConcorso, eventoDelConcorso, riepilogoSvolti } from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { CardAttuale, CardTerminato } from './CardConcorso'
import { ldJson } from '@/lib/schema'
import type { LangConc } from './formato'
import { TP, SITO, percorsoConc, alternateConc, LOCALE_OG, PREFISSO_EVENTI } from './lingua'

// Pagina statica: l'elenco e' quello del momento del build (il sito si ricostruisce ogni notte e a ogni
// modifica pubblicata dal gestionale). Se non c'e' nessun concorso, ne' in corso ne' finito, la pagina
// resta consultabile ma non si fa indicizzare: una pagina vuota non serve a chi cerca.
export function metadataElencoConcorsi(lang: LangConc): Metadata {
  const t = TP[lang]
  const vuota = concorsiAttivi().length + concorsiTerminati().length === 0
  const url = `${SITO}${percorsoConc(lang)}`
  return {
    title: t.titoloElenco,
    description: t.descrElenco,
    alternates: { canonical: url, languages: alternateConc() },
    robots: vuota ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      title: t.titoloElenco, description: t.descrElenco, url, type: 'website', siteName: 'tuttoItalia.ch', locale: LOCALE_OG[lang],
      images: [{ url: '/og/tuttoitalia.png', width: 1200, height: 630, alt: 'tuttoItalia.ch' }],
    },
  }
}

export default function ElencoConcorsi({ lang }: { lang: LangConc }) {
  const t = TP[lang]
  const adesso = new Date()
  const attivi = concorsiAttivi(adesso)
  const terminati = concorsiTerminati(adesso)
  const svolti = riepilogoSvolti(adesso)
  const tr = (c: Parameters<typeof concorsoInLingua>[0]) => concorsoInLingua(c, lang)

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: `${SITO}/` },
      { '@type': 'ListItem', position: 2, name: t.concorsi, item: `${SITO}${percorsoConc(lang)}` },
    ],
  }

  return (
    <div className="container-tt conc-pagina pb-16 pt-8 sm:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{t.concorsi}</h1></div>
      <p className="max-w-[760px] font-sans text-[17px] leading-7 text-corpo">{t.intro}</p>

      <ol className="mt-6 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
        {t.passi.map((p, i) => (
          <li key={p.titolo} className="flex gap-3 rounded-xl border border-line bg-card p-3 sm:p-4">
            <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-ink font-cooper text-[14px] font-bold text-page sm:h-8 sm:w-8 sm:text-[15px]">{i + 1}</span>
            <div>
              <p className="font-cooper text-[16px] font-bold leading-5 text-ink">{p.titolo}</p>
              <p className="mt-0.5 font-sans text-[13px] leading-[18px] text-corpo sm:mt-1 sm:text-[14px] sm:leading-5">{p.testo}</p>
            </div>
          </li>
        ))}
      </ol>

      <section aria-labelledby="conc-attuali" className="mt-12">
        <div className="bordered-title"><h2 id="conc-attuali" className="bt-heading">{t.attuali}</h2></div>
        {attivi.length > 0 ? (
          <div className="grid gap-x-[30px] gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {attivi.map(c => <CardAttuale key={c.id} c={tr(c)} fase={faseConcorso(c, adesso)} evento={eventoDelConcorso(c, lang)} lang={lang} />)}
          </div>
        ) : (
          <div className="max-w-[760px] rounded-xl border border-line bg-card p-5">
            <p className="font-sans text-[16px] leading-6 text-corpo">{t.nessunoAttivo}</p>
            <Link href={`${PREFISSO_EVENTI[lang]}/eventi`} className="leggi mt-3 inline-block">{t.calendario}</Link>
          </div>
        )}
      </section>

      {terminati.length > 0 && (
        <section aria-labelledby="conc-terminati" className="mt-14">
          <div className="bordered-title"><h2 id="conc-terminati" className="bt-heading">{t.terminati}</h2></div>
          {/* la prova di quanti ne abbiamo fatti: conclusi con l'estrazione, a mano o dall'archivio di Base44 */}
          {svolti.concorsi > 0 && (
            <p className="mb-6 flex flex-wrap items-baseline gap-x-8 gap-y-2 rounded-xl border border-line bg-card px-5 py-4 font-sans text-[16px] leading-6 text-corpo" data-totale-svolti="">
              <span><strong className="font-cooper text-[30px] font-bold leading-8 text-ink">{svolti.concorsi}</strong> {t.svolti(svolti.concorsi)}</span>
              {svolti.vincitori > 0 && <span><strong className="font-cooper text-[30px] font-bold leading-8 text-ink">{svolti.vincitori}</strong> {t.vincitoriN(svolti.vincitori)}</span>}
            </p>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            {terminati.map(c => <CardTerminato key={c.id} c={tr(c)} fase={faseConcorso(c, adesso)} evento={eventoDelConcorso(c, lang)} lang={lang} />)}
          </div>
        </section>
      )}
    </div>
  )
}
