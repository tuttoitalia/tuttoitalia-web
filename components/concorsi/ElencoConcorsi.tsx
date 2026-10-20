// Elenco dei concorsi, in tutte le lingue: /concorsi, /wettbewerbe, /concours, /contests (le rotte in app/ sono solo ingressi).
import Link from 'next/link'
import type { Metadata } from 'next'
import { concorsiAttivi, concorsiTerminati, faseConcorso, eventoDelConcorso, riepilogoSvolti } from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { doveQuando, RigaInfo } from './CardConcorso'
import ImmagineConcorso from './ImmagineConcorso'
import { BadgeFaseLive, PulsanteCardLive } from './TestataLive'
import ChiudeTra from './ChiudeTra'
import { AzioniTestata, RiquadroInvito } from './InvitoAccount'
import type { ConcorsoPubblico } from './tipi'
import type { FaseConcorso, EventoCollegato } from '@/lib/concorsi'
import ArchivioConcorsi, { type RigaArchivio } from './ArchivioConcorsi'
import { vincitoriMostrabili, etichettaPremio, fmtDataOra } from './formato'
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

/** Concorso in corso in grande: locandina larga, premio, titolo, conto alla rovescia e pulsante. */
function CardInEvidenza({ c, fase, evento, lang }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null; lang: LangConc }) {
  const t = TP[lang]
  const href = percorsoConc(lang, c.slug)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const estrazione = fmtDataOra(c.data_estrazione, lang, true)
  const apre = fase === 'non_ancora' ? fmtDataOra(c.data_inizio, lang, true) : ''
  return (
    // Locandina verticale 4:5 a riempimento accanto al testo, come nella simulazione approvata da Cirano (20.10.2026)
    <article className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 rounded-2xl border border-line bg-card p-3.5 shadow-[0_10px_30px_-18px_rgba(0,0,0,.45)] sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:p-4">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block self-start">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza} priorita riempi
          className="aspect-[4/5] rounded-xl" />
      </Link>
      <div className="flex min-w-0 flex-col py-1 sm:py-3 sm:pr-4">
        <div className="flex flex-wrap items-center gap-2">
          <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} />
          {fase === 'aperto' && <ChiudeTra quando={c.data_fine || c.data_estrazione} lang={lang} />}
        </div>
        {premio && <p className="mt-4 font-cooper text-[14px] font-bold uppercase tracking-[.1em] text-primary">{premio}</p>}
        <h3 className="mt-1.5 font-cooper text-[24px] font-bold leading-[27px] tracking-[-.01em] text-ink sm:text-[34px] sm:leading-[37px]">
          <Link href={href} className="hover:text-primary">{c.titolo}</Link>
        </h3>
        <ul className="mt-4 space-y-1.5">
          {evento && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
            <RigaInfo icona="evento"><span className="font-semibold text-ink">{evento.titolo}</span></RigaInfo>
          )}
          {luogo && <RigaInfo icona="pin">{luogo}</RigaInfo>}
          {quando && <RigaInfo icona="data">{quando}</RigaInfo>}
          {apre && <RigaInfo icona="ora">{t.iscrizioniDal(apre)}</RigaInfo>}
          {estrazione && <RigaInfo icona="ora">{t.estrazioneDi(estrazione)}</RigaInfo>}
        </ul>
        <div className="mt-auto pt-6">
          <PulsanteCardLive slug={c.slug} fase={fase} href={href} titolo={c.titolo} lang={lang} />
        </div>
      </div>
    </article>
  )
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

  // Ultimi vincitori: i nomi pubblici ("Laura F.") dei concorsi conclusi piu' recenti, per far vedere che si vince davvero
  const ultimiVincitori = terminati
    .filter(c => faseConcorso(c, adesso) === 'estratto')
    .flatMap(c0 => { const c = tr(c0); return vincitoriMostrabili(c.vincitori_pubblici).map(v => ({ nome: v.nome, titolo: c.titolo, href: percorsoConc(lang, c.slug) })) })
    .slice(0, 12)

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: `${SITO}/` },
      { '@type': 'ListItem', position: 2, name: t.concorsi, item: `${SITO}${percorsoConc(lang)}` },
    ],
  }

  return (
    <div className="container-tt conc-pagina pb-16 pt-6 sm:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      {/* Testata scura: promessa, numeri e invito (registrazione per chi non e' entrato) */}
      <section className="relative overflow-hidden rounded-3xl bg-[#111] px-6 py-9 text-white sm:px-10 sm:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-[linear-gradient(#0a7d33_0_33%,#fff_33%_66%,#c8102e_66%)]" />
        <p className="font-cooper text-[13px] font-bold uppercase tracking-[.14em] text-[#ff5a6e]">{t.kicker}</p>
        <h1 className="mt-2 max-w-[760px] font-cooper text-[34px] font-bold leading-[38px] tracking-[-.02em] sm:text-[46px] sm:leading-[50px]">{t.heroTitolo}</h1>
        <p className="mt-3 max-w-[680px] font-sans text-[17px] leading-7 text-white/85">{t.heroSub}</p>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-sans text-[15px] text-white/80" data-totale-svolti="">
          {attivi.length > 0 && <span><strong className="mr-1.5 font-cooper text-[30px] font-bold text-white">{attivi.length}</strong>{t.inCorsoN(attivi.length)}</span>}
          {svolti.concorsi > 0 && <span><strong className="mr-1.5 font-cooper text-[30px] font-bold text-white">{svolti.concorsi}</strong>{t.svolti(svolti.concorsi)}</span>}
          {svolti.vincitori > 0 && <span><strong className="mr-1.5 font-cooper text-[30px] font-bold text-white">{svolti.vincitori}</strong>{t.vincitoriN(svolti.vincitori)}</span>}
        </div>
        <AzioniTestata lang={lang} haInCorso={attivi.length > 0} />
      </section>

      <section id="in-corso" aria-labelledby="conc-attuali" className="mt-12 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
        <div className="bordered-title"><h2 id="conc-attuali" className="bt-heading">{t.attuali}</h2></div>
        {attivi.length > 0 ? (
          <div className="grid gap-8">
            {attivi.map(c => <CardInEvidenza key={c.id} c={tr(c)} fase={faseConcorso(c, adesso)} evento={eventoDelConcorso(c, lang)} lang={lang} />)}
          </div>
        ) : (
          <div className="max-w-[760px] rounded-xl border border-line bg-card p-5">
            <p className="font-sans text-[16px] leading-6 text-corpo">{t.nessunoAttivo}</p>
            <Link href={`${PREFISSO_EVENTI[lang]}/eventi`} className="leggi mt-3 inline-block">{t.calendario}</Link>
          </div>
        )}
      </section>

      <RiquadroInvito lang={lang} />

      {/* Come funziona: tre passi */}
      <section aria-labelledby="conc-come" className="mt-12">
        <div className="bordered-title"><h2 id="conc-come" className="bt-heading">{t.comeFunziona}</h2></div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.passi.map((p, i) => (
            <li key={p.titolo} className="rounded-2xl border border-line bg-card p-5">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-cooper text-[18px] font-bold text-white">{i + 1}</span>
              <p className="mt-3 font-cooper text-[18px] font-bold leading-6 text-ink">{p.titolo}</p>
              <p className="mt-1 font-sans text-[15px] leading-6 text-corpo">{p.testo}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Ultimi vincitori: la prova che si vince davvero */}
      {ultimiVincitori.length > 0 && (
        <section aria-labelledby="conc-vinc" className="mt-12">
          <div className="bordered-title"><h2 id="conc-vinc" className="bt-heading">{t.ultimiVincitori}</h2></div>
          <p className="-mt-2 mb-4 font-sans text-[15px] leading-6 text-corpo">{t.ultimiVincitoriSub}</p>
          <ul className="flex flex-wrap gap-2">
            {ultimiVincitori.map((v, i) => (
              <li key={i}>
                <Link href={v.href} className="inline-flex items-baseline gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 font-sans text-[14px] text-corpo hover:border-ink">
                  <strong className="font-semibold text-ink">{v.nome}</strong><span>· {v.titolo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {terminati.length > 0 && (
        <section aria-labelledby="conc-terminati" className="mt-12">
          <div className="bordered-title"><h2 id="conc-terminati" className="bt-heading">{t.terminati}</h2></div>
          <ArchivioConcorsi righe={righe} lang={lang} />
        </section>
      )}
    </div>
  )
}
