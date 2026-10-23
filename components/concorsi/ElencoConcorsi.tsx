// Elenco dei concorsi, in tutte le lingue: /concorsi, /wettbewerbe, /concours, /contests (le rotte in app/ sono solo ingressi).
import Link from 'next/link'
import type { Metadata } from 'next'
import { concorsiAttivi, concorsiTerminati, faseConcorso, eventoDelConcorso, riepilogoSvolti } from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { doveQuando, RigaInfo } from './CardConcorso'
import ImmagineConcorso from './ImmagineConcorso'
import { BadgeFaseLive, PulsanteCardLive } from './TestataLive'
import ChiudeTra from './ChiudeTra'
import ContoRovescia from './ContoRovescia'
import PuoiPartecipareTra from './PuoiPartecipareTra'
import InArrivoCompatto, { type VoceArrivo } from './InArrivoCompatto'
import { imgW } from '@/lib/img'
import { AzioniTestata, RiquadroInvito } from './InvitoAccount'
import type { ConcorsoPubblico } from './tipi'
import type { FaseConcorso, EventoCollegato } from '@/lib/concorsi'
import ArchivioConcorsi, { type RigaArchivio } from './ArchivioConcorsi'
import { vincitoriMostrabili, etichettaPremio, fmtData, fmtDataOra } from './formato'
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

// Versione «premium» (scelta da Cirano il 23.10.2026): di giorno carta chiara e oro, nera con la luna accesa: testata scura, concorso in corso con la
// locandina in cornice d'oro su fondo sfocato e conto alla rovescia, subito sotto il mosaico «Chi ha gia' vinto».
const PREM: Record<LangConc, { arrivoK: string; arrivo: string; arrivoSub: string; presto: string; ricordami: string; scheda: string; aprono: string; kicker: string; h1a: string; h1b: string; h1bPremio: string; chiVinto: string; chiVintoSub: string; archivio: string; partecipa: string }> = {
  it: { arrivoK: 'Prossimamente', arrivo: 'In arrivo', arrivoSub: 'Concorsi già in calendario. Le iscrizioni non sono ancora aperte: segnati la data.', presto: 'Presto', ricordami: 'Ricordamelo nel calendario', scheda: 'Scheda dell’evento', aprono: 'Le iscrizioni aprono tra', kicker: 'Concorsi tuttoItalia', h1a: 'Vinci il tuo', h1b: 'prossimo concerto', h1bPremio: 'prossimo premio', chiVinto: 'Chi ha già vinto', chiVintoSub: 'Biglietti regalati ai nostri lettori per i grandi concerti e spettacoli italiani in Svizzera.', archivio: 'Tutto l\'archivio', partecipa: 'Partecipa gratis' },
  de: { arrivoK: 'Demnächst', arrivo: 'Bald verfügbar', arrivoSub: 'Wettbewerbe, die schon geplant sind. Die Teilnahme ist noch nicht offen: Merk dir das Datum.', presto: 'Bald', ricordami: 'Im Kalender eintragen', scheda: 'Zum Event', aprono: 'Die Teilnahme öffnet in', kicker: 'Wettbewerbe tuttoItalia', h1a: 'Gewinne dein', h1b: 'nächstes Konzert', h1bPremio: 'nächsten Preis', chiVinto: 'Wer schon gewonnen hat', chiVintoSub: 'Tickets, die wir unseren Lesern für grosse italienische Konzerte und Shows in der Schweiz geschenkt haben.', archivio: 'Ganzes Archiv', partecipa: 'Gratis mitmachen' },
  fr: { arrivoK: 'Prochainement', arrivo: 'Bientôt', arrivoSub: 'Des concours déjà au programme. Les inscriptions ne sont pas encore ouvertes : note la date.', presto: 'Bientôt', ricordami: 'Ajouter au calendrier', scheda: 'Voir l’événement', aprono: 'Les inscriptions ouvrent dans', kicker: 'Concours tuttoItalia', h1a: 'Gagne ton', h1b: 'prochain concert', h1bPremio: 'prochain prix', chiVinto: 'Ils ont déjà gagné', chiVintoSub: 'Des billets offerts à nos lecteurs pour les grands concerts et spectacles italiens en Suisse.', archivio: 'Toutes les archives', partecipa: 'Participer gratuitement' },
  en: { arrivoK: 'Coming soon', arrivo: 'Coming up', arrivoSub: 'Contests already on the calendar. Entries are not open yet: save the date.', presto: 'Soon', ricordami: 'Add to my calendar', scheda: 'Event page', aprono: 'Entries open in', kicker: 'tuttoItalia contests', h1a: 'Win your', h1b: 'next concert', h1bPremio: 'next prize', chiVinto: 'Who has already won', chiVintoSub: 'Tickets we gave to our readers for major Italian concerts and shows in Switzerland.', archivio: 'Full archive', partecipa: 'Enter for free' },
}

function CardInEvidenza({ c, fase, evento, lang }: { c: ConcorsoPubblico; fase: FaseConcorso; evento: EventoCollegato | null; lang: LangConc }) {
  const t = TP[lang]
  const href = percorsoConc(lang, c.slug)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const estrazione = fmtDataOra(c.data_estrazione, lang, true)
  const apre = fase === 'non_ancora' ? fmtDataOra(c.data_inizio, lang, true) : ''
  const sfondo = c.immagine_url || evento?.immagine || null
  return (
    <article className="relative isolate overflow-hidden rounded-[24px] border border-[#ecdcae] bg-white shadow-[0_24px_60px_-34px_rgba(120,86,0,.45)] dark:border-transparent dark:bg-[#1b1915] dark:shadow-none">
      {sfondo && <div aria-hidden className="absolute inset-0 -z-10 scale-125 bg-cover bg-center opacity-[.28] blur-[40px] brightness-[1.15] dark:opacity-100 dark:blur-[28px] dark:brightness-[.42]" style={{ backgroundImage: `url("${imgW(sfondo, 480)}")` }} />}
      <div className="grid items-center gap-6 p-4 sm:p-8 md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[330px_minmax(0,1fr)]">
        {/* Cornice d'oro (23.10.2026): bordo sfumato attorno alla locandina, come una cornice da quadro */}
        <Link href={href} tabIndex={-1} aria-hidden="true"
          className="mx-auto block w-full max-w-[330px] rounded-[22px] bg-gradient-to-br from-[#f7dc7a] via-[#c98f0e] to-[#f2c84b] p-[7px] shadow-[0_30px_60px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.55)]">
          <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza} priorita riempi
            className="aspect-[4/5] rounded-[15px] ring-1 ring-[#7a5400]/60" />
        </Link>
        <div className="flex min-w-0 flex-col gap-3 text-[#2b2b2b] dark:text-[#e7e2d6]">
          <div className="flex flex-wrap items-center gap-2">
            <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} />
            {fase === 'aperto' && <span className="md:hidden"><ChiudeTra quando={c.data_fine || c.data_estrazione} lang={lang} /></span>}
          </div>
          <h3 className="font-cooper text-[36px] font-bold uppercase leading-[.95] text-[#131313] dark:text-white sm:text-[52px]">
            <Link href={href} className="hover:text-[#a8780a] dark:hover:text-[#f2c84b]">{c.titolo}</Link>
          </h3>
          {premio && <span className="self-start rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-3.5 py-2 font-cooper text-[18px] font-bold leading-none text-[#241800]">★ {premio}</span>}
          <ul className="space-y-1.5 [&_li]:text-[#2b2b2b] [&_svg]:text-[#a8780a] dark:[&_li]:text-[#e7e2d6] dark:[&_svg]:text-[#f2c84b]">
            {evento && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
              <RigaInfo icona="evento"><span className="font-semibold text-[#131313] dark:text-white">{evento.titolo}</span></RigaInfo>
            )}
            {luogo && <RigaInfo icona="pin">{luogo}</RigaInfo>}
            {quando && <RigaInfo icona="data">{quando}</RigaInfo>}
            {apre && <RigaInfo icona="ora">{t.iscrizioniDal(apre)}</RigaInfo>}
            {estrazione && <RigaInfo icona="ora">{t.estrazioneDi(estrazione)}</RigaInfo>}
          </ul>
          {fase === 'aperto' && <div className="hidden md:block"><ContoRovescia quando={c.data_fine || c.data_estrazione} lang={lang} /></div>}
          <div className="pt-2">
            <PulsanteCardLive slug={c.slug} fase={fase} href={href} titolo={c.titolo} lang={lang} />
          </div>
        </div>
      </div>
    </article>
  )
}

// Concorso pubblicato con le iscrizioni che aprono piu' avanti (23.10.2026): card scura, foto dell'evento
// che sfuma nel nero, locandina col bordo oro, data di apertura, conto alla rovescia all'apertura e
// promemoria nel calendario (Google Calendar, nessun dato del lettore inviato a noi).
function CardInArrivo({ c, evento, lang }: { c: ConcorsoPubblico; evento: EventoCollegato | null; lang: LangConc }) {
  const P = PREM[lang]
  const t = TP[lang]
  const href = percorsoConc(lang, c.slug)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const apre = fmtDataOra(c.data_inizio, lang, true)
  const foto = c.immagine_url || evento?.immagine || null
  const gcal = (() => {
    const d = c.data_inizio ? new Date(c.data_inizio) : null
    if (!d || Number.isNaN(d.getTime())) return null
    const z = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const fine = new Date(d.getTime() + 30 * 60_000)
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${c.titolo}: ${t.iscrizioniDal(apre)}`)}&dates=${z(d)}/${z(fine)}&details=${encodeURIComponent(`${SITO}${href}`)}`
  })()
  return (
    <article className="relative isolate overflow-hidden rounded-[24px] bg-[#17150f] text-[#e7e2d6] shadow-[0_30px_70px_-40px_rgba(0,0,0,.6)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto && <img src={imgW(foto, 960)} alt="" aria-hidden className="absolute right-0 top-0 -z-20 h-full w-full object-cover opacity-70 brightness-[.85] grayscale-[.25] md:w-[62%]" />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(23,21,15,.98)_30%,rgba(23,21,15,.78)_60%,rgba(23,21,15,.55))]" />
      <div className="grid items-center gap-6 p-4 sm:p-8 md:grid-cols-[260px_minmax(0,1fr)]">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="relative mx-auto block w-full max-w-[280px]">
          <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} larghezza={c.immagine_larghezza} riempi
            className="aspect-[4/5] rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,.55)] outline outline-[1.5px] -outline-offset-[1.5px] outline-[#d9a520]/80" />
          <span className="absolute left-3 top-3 rounded-full border border-[#f2c84b]/60 bg-[#17150f]/85 px-3 py-1.5 font-cooper text-[15px] font-bold uppercase tracking-[.04em] text-[#f2c84b]">{P.presto}</span>
        </Link>
        <div className="flex min-w-0 flex-col gap-3">
          {apre && <span className="self-start rounded-md border border-[#f2c84b]/45 bg-[#f2c84b]/[.14] px-2.5 py-1 font-cooper text-[14px] font-bold uppercase tracking-[.06em] text-[#f2c84b]">{t.iscrizioniDal(apre)}</span>}
          <h3 className="font-cooper text-[34px] font-bold uppercase leading-[.95] text-white sm:text-[50px]">
            <Link href={href} className="hover:text-[#f2c84b]">{c.titolo}</Link>
          </h3>
          {premio && <span className="self-start rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-3.5 py-2 font-cooper text-[18px] font-bold leading-none text-[#241800]">★ {premio}</span>}
          <ul className="space-y-1.5 [&_li]:text-[#e7e2d6] [&_svg]:text-[#f2c84b]">
            {evento && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && <RigaInfo icona="evento"><span className="font-semibold text-white">{evento.titolo}</span></RigaInfo>}
            {luogo && <RigaInfo icona="pin">{luogo}</RigaInfo>}
            {quando && <RigaInfo icona="data">{quando}</RigaInfo>}
          </ul>
          <div className="flex flex-wrap items-end gap-4 pt-1">
            <PuoiPartecipareTra quando={c.data_inizio} href={href} lang={lang} />
            {gcal && (
              <a href={gcal} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#f2c84b] px-5 font-sans text-[15.5px] font-bold text-[#f2c84b] hover:bg-[#f2c84b] hover:text-[#241800]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17M12 13v5M9.5 15.5h5" /></svg>
                {P.ricordami}
              </a>
            )}
            {evento?.url && <Link href={evento.url} className="font-sans text-[15px] font-semibold text-[#f2c84b] hover:underline">{P.scheda} ›</Link>}
          </div>
        </div>
      </div>
    </article>
  )
}

const LOC: Record<LangConc, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
/** Dati di una card piccola di «In arrivo» (InArrivoCompatto) */
function voceArrivo(c0: ConcorsoPubblico, lang: LangConc): VoceArrivo {
  const c = concorsoInLingua(c0, lang)
  const evento = eventoDelConcorso(c0, lang)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const dataEv = c.data_evento || evento?.data || ''
  const d = dataEv ? new Date(`${dataEv.slice(0, 10)}T12:00:00Z`) : null
  const ap = c.data_inizio ? new Date(c.data_inizio) : null
  const foto = c.immagine_url || evento?.immagine || null
  return {
    id: c.id, href: percorsoConc(lang, c.slug), titolo: c.titolo, img: foto ? imgW(foto, 480) : null, premio: etichettaPremio(c) || '',
    quando, dove: luogo, apreIso: c.data_inizio || null,
    apre: ap && !Number.isNaN(ap.getTime()) ? ap.toLocaleDateString(LOC[lang], { day: 'numeric', month: 'short', timeZone: 'Europe/Zurich' }) : '',
    mese: d && !Number.isNaN(d.getTime()) ? dataEv.slice(0, 7) : '',
    meseNome: d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(LOC[lang], { month: 'long', timeZone: 'Europe/Zurich' }) : '',
  }
}

type Tessera = { id: string; href: string; titolo: string; img: string | null; premio: string; vincitori: number; data: string }
/** Mosaico dei concorsi conclusi: tessere di misure diverse, etichetta d'oro con i vincitori. */
function MosaicoVinti({ tessere, lang }: { tessere: Tessera[]; lang: LangConc }) {
  const t = TP[lang]
  const forma = (i: number) => (i === 0 || i === 9 ? 'col-span-2 row-span-2' : i === 3 || i === 6 || i === 13 ? 'row-span-2' : '')
  return (
    <ul className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-2.5 sm:auto-rows-[170px] sm:grid-cols-4 xl:grid-cols-6">
      {tessere.map((x, i) => (
        <li key={x.id} className={`${forma(i)} min-w-0`}>
          <Link href={x.href} className="group relative block h-full overflow-hidden rounded-[14px] bg-[#222] shadow-[0_10px_24px_-16px_rgba(0,0,0,.45)] dark:shadow-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {x.img && <img src={imgW(x.img, i === 0 || i === 9 ? 640 : 360)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
            <span className="absolute inset-0 flex flex-col justify-end gap-1 bg-[linear-gradient(180deg,transparent_35%,rgba(0,0,0,.88))] p-3">
              {x.vincitori > 0 && <span className="self-start rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-2 py-1 font-cooper text-[13px] font-bold leading-none text-[#241800]">{x.vincitori} {t.vincitoriN(x.vincitori)}</span>}
              <span className={`font-cooper font-bold leading-[1.02] text-white ${i === 0 || i === 9 ? 'text-[26px] sm:text-[32px]' : 'text-[18px] sm:text-[20px]'}`}>{x.titolo}</span>
              <span className="font-sans text-[12px] text-[#ddd]">{[x.premio, x.data].filter(Boolean).join(' · ')}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function ElencoConcorsi({ lang }: { lang: LangConc }) {
  const t = TP[lang]
  const adesso = new Date()
  // In corso = iscrizioni aperte (o chiuse in attesa di estrazione); in arrivo = pubblicati che aprono piu' avanti
  const tuttiAttivi = concorsiAttivi(adesso)
  const attivi = tuttiAttivi.filter(c => faseConcorso(c, adesso) !== 'non_ancora')
  const inArrivo = tuttiAttivi.filter(c => faseConcorso(c, adesso) === 'non_ancora')
    .sort((a, b) => (Date.parse(a.data_inizio || '') || 0) - (Date.parse(b.data_inizio || '') || 0))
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

  const tessere: Tessera[] = terminati
    .filter(c => faseConcorso(c, adesso) === 'estratto')
    .map(c0 => {
      const c = tr(c0)
      const evento = eventoDelConcorso(c0, lang)
      return { id: c.id, href: percorsoConc(lang, c.slug), titolo: c.titolo, img: c.immagine_url || evento?.immagine || null,
        premio: etichettaPremio(c) || '', vincitori: vincitoriMostrabili(c.vincitori_pubblici).length,
        data: fmtData(c.data_estrazione, lang, false) }
    })
    .filter(x => x.img)
    .slice(0, 18)
  const P = PREM[lang]
  // «Vinci il tuo prossimo concerto» solo se i concorsi in corso mettono in palio concerti, altrimenti «prossimo premio» (Cirano, 23.10.2026)
  const soloConcerti = attivi.length > 0 && attivi.every(c => (c.tipo || '').toLowerCase() === 'concerto')

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: `${SITO}/` },
      { '@type': 'ListItem', position: 2, name: t.concorsi, item: `${SITO}${percorsoConc(lang)}` },
    ],
  }

  return (
    <div className="conc-pagina pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      <div className="bg-[#f4f2ed] pb-12 text-[#2b2b2b] dark:bg-[#121212] dark:text-[#e7e2d6]">
        <div className="container-tt">
          {/* Testata: titolo e numeri in oro, invito a registrarsi per chi non e' entrato */}
          <section className="grid items-end gap-6 pb-5 pt-8 sm:pt-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="font-cooper text-[14px] font-bold uppercase tracking-[.14em] text-[#8a6400] dark:text-[#f2c84b]">★ {P.kicker}</p>
              <h1 className="mt-2.5 font-cooper text-[44px] font-bold uppercase leading-[.9] text-[#131313] dark:text-white sm:text-[72px]">
                {P.h1a} <span className="bg-gradient-to-br from-[#c9961f] via-[#a8780a] to-[#7a5600] bg-clip-text text-transparent dark:from-[#f7d774] dark:via-[#d9a520] dark:to-[#a8780a]">{soloConcerti ? P.h1b : P.h1bPremio}</span>
              </h1>
              <p className="mt-3 max-w-[620px] font-sans text-[16px] leading-6 text-[#3a3a3a] dark:text-[#cfc8b6]">{t.heroSub}</p>
              <AzioniTestata lang={lang} haInCorso={attivi.length > 0} />
            </div>
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-[#e3d6b5] shadow-[0_12px_30px_-20px_rgba(0,0,0,.35)] dark:bg-[#3a3427] dark:shadow-none" data-totale-svolti="">
              {[[attivi.length, t.inCorsoN(attivi.length)], [svolti.concorsi, t.svolti(svolti.concorsi)], [svolti.vincitori, t.vincitoriN(svolti.vincitori)]].map(([n, l]) => (
                <div key={String(l)} className="bg-white px-3 py-3.5 dark:bg-[#1b1915] sm:px-4">
                  <dd className="font-cooper text-[32px] font-bold leading-none text-[#a8780a] dark:text-[#f2c84b] sm:text-[44px]">{n}</dd>
                  <dt className="mt-1 font-sans text-[13px] text-[#62666d] dark:text-[#cfc8b6]">{l}</dt>
                </div>
              ))}
            </dl>
          </section>

          <section id="in-corso" aria-labelledby="conc-attuali" className="mt-4 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
            <h2 id="conc-attuali" className="sr-only">{t.attuali}</h2>
            {attivi.length > 0 ? (
              <div className="grid gap-6">
                {attivi.map(c => <CardInEvidenza key={c.id} c={tr(c)} fase={faseConcorso(c, adesso)} evento={eventoDelConcorso(c, lang)} lang={lang} />)}
              </div>
            ) : (
              <div className="max-w-[760px] rounded-2xl border border-[#ecdcae] bg-white p-5 dark:border-white/15 dark:bg-white/[.06]">
                <p className="font-sans text-[16px] leading-6 text-[#2b2b2b] dark:text-[#e7e2d6]">{t.nessunoAttivo}</p>
                <Link href={`${PREFISSO_EVENTI[lang]}/eventi`} className="mt-3 inline-block font-semibold text-[#8a6400] underline dark:text-[#f2c84b] underline-offset-4">{t.calendario}</Link>
              </div>
            )}
          </section>

          {inArrivo.length > 0 && (
            <section aria-labelledby="conc-arrivo" className="mt-12">
              <p className="font-cooper text-[15px] font-bold uppercase tracking-[.04em] text-[#8a6400] dark:text-[#f2c84b]">★ {P.arrivoK}</p>
              <h2 id="conc-arrivo" className="mt-1.5 font-cooper text-[38px] font-bold uppercase leading-[.92] text-[#131313] dark:text-white sm:text-[56px]">{P.arrivo}</h2>
              <p className="mb-5 mt-2 max-w-[620px] font-sans text-[16px] leading-6 text-[#4a4538] dark:text-[#cfc8b6]">{P.arrivoSub}</p>
              {inArrivo.length > 4 ? (
                // piu' di 4: versione compatta (striscia del prossimo + griglia piccola, filtri per mese)
                <InArrivoCompatto lang={lang} voci={inArrivo.map(c0 => voceArrivo(c0, lang))} />
              ) : (
                <div className="grid gap-6">
                  {inArrivo.map(c => <CardInArrivo key={c.id} c={tr(c)} evento={eventoDelConcorso(c, lang)} lang={lang} />)}
                </div>
              )}
            </section>
          )}

          {tessere.length > 0 && (
            <section aria-labelledby="conc-vinto" className="mt-12">
              <h2 id="conc-vinto" className="font-cooper text-[32px] font-bold uppercase leading-[.95] text-[#131313] dark:text-white sm:text-[46px]">{P.chiVinto}</h2>
              <p className="mb-4 mt-2 max-w-[620px] font-sans text-[15px] leading-6 text-[#62666d] dark:text-[#cfc8b6]">{P.chiVintoSub}</p>
              <MosaicoVinti tessere={tessere} lang={lang} />
              <div className="mt-6 text-center">
                <a href="#conc-terminati" className="inline-flex rounded-full border-2 border-[#c9961f] bg-white px-6 py-3 font-cooper text-[17px] font-bold text-[#8a6400] hover:bg-[#f2c84b] hover:text-[#241800] dark:border-[#f2c84b] dark:bg-transparent dark:text-[#f2c84b]">{P.archivio} ›</a>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="container-tt">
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

      {terminati.length > 0 && (
        <section aria-labelledby="conc-terminati" className="mt-12">
          <div className="bordered-title"><h2 id="conc-terminati" className="bt-heading">{t.terminati}</h2></div>
          <ArchivioConcorsi righe={righe} lang={lang} />
        </section>
      )}
      </div>
    </div>
  )
}
