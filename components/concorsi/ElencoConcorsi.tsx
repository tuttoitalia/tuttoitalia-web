// Elenco dei concorsi, in tutte le lingue: /concorsi, /wettbewerbe, /concours, /contests (le rotte in app/ sono solo ingressi).
import Link from 'next/link'
import type { Metadata } from 'next'
import { concorsiAttivi, concorsiTerminati, faseConcorso, eventoDelConcorso, riepilogoSvolti } from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { CardAttuale, doveQuando } from './CardConcorso'
import ArchivioConcorsi, { type RigaArchivio } from './ArchivioConcorsi'
import { vincitoriMostrabili, etichettaPremio } from './formato'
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
  // Archivio compatto: una riga per concorso (vedi ArchivioConcorsi.tsx)
  const righe: RigaArchivio[] = terminati.map(c0 => {
    const c = tr(c0)
    const evento = eventoDelConcorso(c0, lang)
    const { luogo, quando } = doveQuando(c, evento, lang)
    const vincitori = vincitoriMostrabili(c.vincitori_pubblici).map(v => v.nome)
    return {
      id: c.id, href: percorsoConc(lang, c.slug), titolo: c.titolo,
      anno: (c.data_evento || evento?.data || '').slice(0, 4) || null,
      meta: [quando, luogo].filter(Boolean).join(' · '),
      premio: etichettaPremio(c) || '',
      vincitori, etichettaVincitori: `${vincitori.length} ${t.vincitoriN(vincitori.length)}`,
      img: c.immagine_url, alternativa: evento?.immagine ?? null, larghezza: c.immagine_larghezza ?? null,
    }
  })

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

      {/* Testata in una riga: titolo e introduzione a sinistra, i numeri dei concorsi svolti a destra */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b-[1.5px] border-ink pb-4">
        <div className="min-w-0">
          <h1 className="font-cooper text-[34px] font-bold leading-[38px] text-ink">{t.concorsi}</h1>
          <p className="mt-1.5 max-w-[640px] font-sans text-[16px] leading-6 text-corpo">{t.intro}</p>
        </div>
        {svolti.concorsi > 0 && (
          <p className="flex flex-wrap items-baseline gap-x-6 font-sans text-[15px] text-corpo" data-totale-svolti="">
            <span><strong className="mr-1 font-cooper text-[26px] font-bold text-ink">{svolti.concorsi}</strong>{t.svolti(svolti.concorsi)}</span>
            {svolti.vincitori > 0 && <span><strong className="mr-1 font-cooper text-[26px] font-bold text-ink">{svolti.vincitori}</strong>{t.vincitoriN(svolti.vincitori)}</span>}
          </p>
        )}
      </div>


      <section aria-labelledby="conc-attuali" className="mt-8">
        <div className="bordered-title"><h2 id="conc-attuali" className="bt-heading">{t.attuali}</h2></div>
        {attivi.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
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
        <section aria-labelledby="conc-terminati" className="mt-12">
          <div className="bordered-title"><h2 id="conc-terminati" className="bt-heading">{t.terminati}</h2></div>
          <ArchivioConcorsi righe={righe} lang={lang} />
        </section>
      )}
    </div>
  )
}
