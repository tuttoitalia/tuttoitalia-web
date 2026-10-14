import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  tuttiConcorsi, concorsoBySlug, concorsiAttivi, faseConcorso, eventoDelConcorso, terminiDelConcorso, htmlPulito, titoloPagina,
  type FaseConcorso,
} from '@/lib/concorsi'
import { testoPiano } from '@/lib/eventi'
import { ldJson } from '@/lib/schema'
import { INTERVALLO_ISCRIZIONI_MINUTI, type ConcorsoPubblico } from '@/components/concorsi/tipi'
import { etichettaPremio, etichettaOrdine, fmtData, fmtDataEvento, fmtDataOra } from '@/components/concorsi/formato'
import ImmagineConcorso from '@/components/concorsi/ImmagineConcorso'
import { CardAttuale, doveQuando } from '@/components/concorsi/CardConcorso'
import { BadgeFase } from '@/components/concorsi/BadgeFase'
import { BadgeFaseLive, AncoraPartecipa } from '@/components/concorsi/TestataLive'
import SoloSeInCorso, { SoloSeRiaperto } from '@/components/concorsi/StatoLive'
import Vincitori from '@/components/concorsi/Vincitori'
import GalleriaConcorso from '@/components/concorsi/GalleriaConcorso'
import FormPartecipazione from '@/components/concorsi/FormPartecipazione'

const B = 'https://www.tuttoitalia.ch'
// Segnaposto quando non c'e' ancora nessun concorso: l'export statico vuole almeno un percorso.
const VUOTO = 'nessun-concorso'

export const dynamicParams = false
export function generateStaticParams() {
  const tutti = tuttiConcorsi()
  return tutti.length ? tutti.map(c => ({ slug: c.slug })) : [{ slug: VUOTO }]
}

const ENTITA: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' }
/** Entita' HTML di uso comune in testo semplice: Next riscrive le & della description, quindi un &amp; rimasto uscirebbe letterale. */
const decodifica = (s: string): string => s
  .replace(/&#(\d{1,7});/g, (m, n) => (Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : m))
  .replace(/&#x([0-9a-f]{1,6});/gi, (m, n) => (parseInt(n, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(n, 16)) : m))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITA[n.toLowerCase()] ?? m)

/** Descrizione per i motori: quella scritta nel gestionale, altrimenti il testo del concorso (senza i titoli, che si attaccherebbero al primo paragrafo), altrimenti una frase costruita sui dati veri. */
function descrizione(c: ConcorsoPubblico, fase: FaseConcorso): string {
  if (c.seo_description) return c.seo_description
  const corpo = decodifica(testoPiano(htmlPulito(c.descrizione).replace(/<h[1-6]\b[\s\S]*?<\/h[1-6]\s*>/gi, ' '), 1000))
  const d = corpo.length > 155 ? corpo.slice(0, 154).trimEnd() + '…' : corpo
  if (d) return d
  const premio = etichettaPremio(c)
  const estr = fmtData(c.data_estrazione, 'it')
  const entro160 = (s: string) => (s.length > 160 ? s.slice(0, 159).replace(/\s+\S*$/, '') + '…' : s)
  if (fase === 'estratto') {
    // dove e quando, se si sa: per le voci dell'archivio e' quello che distingue una pagina dall'altra
    const dove = [c.luogo, fmtDataEvento(c.data_evento, 'it')].filter(Boolean).join(', ')
    return entro160(`Concorso concluso: ${c.titolo}${dove ? ` (${dove})` : ''}. Scopri premi e vincitori su tuttoItalia.ch.`)
  }
  // chiuso (o pubblicato ma scaduto): niente "partecipa gratis" nello snippet di una pagina dove non si puo' piu' partecipare
  if (fase === 'chiuso' || fase === 'scaduto') return entro160(`${c.titolo}: iscrizioni chiuse.${estr ? ` Estrazione il ${estr}.` : ''} Scopri gli altri concorsi di tuttoItalia.ch.`)
  return entro160(`${c.titolo}: partecipa gratis al concorso di tuttoItalia.ch${premio ? ` e vinci ${premio.toLowerCase()}` : ''}.${estr ? ` Estrazione il ${estr}.` : ''}`)
}

/** Immagine per le anteprime social: solo indirizzi veri (http o https, oppure un file del sito come quelli dell'archivio storico), mai i dati incorporati. */
const immagineSocial = (c: ConcorsoPubblico, immagineEvento: string | null): string | null => {
  const u = [c.immagine_url, immagineEvento].find((x): x is string => !!x && (/^https?:\/\//i.test(x) || (x.startsWith('/') && !x.startsWith('//'))))
  return u ? (u.startsWith('/') ? `${B}${u}` : u) : null
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const c = concorsoBySlug(slug)
  if (!c) return { title: 'Concorso', robots: { index: false, follow: false } }
  const fase = faseConcorso(c)
  const titolo = titoloPagina(c)
  const descr = descrizione(c, fase)
  const img = immagineSocial(c, eventoDelConcorso(c)?.immagine ?? null)
  return {
    title: titolo,
    description: descr,
    ...(c.seo_keywords.length ? { keywords: c.seo_keywords } : {}),
    alternates: { canonical: `${B}/concorsi/${c.slug}` },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      title: titolo, description: descr, url: `${B}/concorsi/${c.slug}`, type: 'website', siteName: 'tuttoItalia.ch', locale: 'it_CH',
      images: img ? [{ url: img, alt: c.titolo }] : [{ url: '/og/tuttoitalia.png', width: 1200, height: 630, alt: 'tuttoItalia.ch' }],
    },
    twitter: { card: 'summary_large_image', title: titolo, description: descr, images: [img || '/og/tuttoitalia.png'] },
  }
}

// Il titolo della pagina e' l'unico h1: un h1 dentro il testo scritto nel gestionale diventa h2.
const declassaH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')

function Dato({ etichetta, children }: { etichetta: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">{etichetta}</dt>
      <dd className="mt-0.5 font-sans text-[16px] leading-6 text-ink">{children}</dd>
    </div>
  )
}

export default async function ConcorsoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const c = concorsoBySlug(slug)
  if (!c) notFound()

  const adesso = new Date()
  const fase = faseConcorso(c, adesso)
  const evento = eventoDelConcorso(c)
  const termini = terminiDelConcorso(c)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento)
  const apre = fmtDataOra(c.data_inizio, 'it', true)
  const chiude = fmtDataOra(c.data_fine, 'it', true)
  const estrazione = fmtDataOra(c.data_estrazione, 'it', true)
  const altri = concorsiAttivi(adesso).filter(x => x.slug !== c.slug).slice(0, 3)
  // un concorso datato (gia' concluso, inserito a mano o dall'archivio) non ha mai il modulo, qualunque sia lo stato scritto nel gestionale
  // Anche un concorso chiuso a mano (stato «chiuso») ha il modulo nella pagina: se lo staff preme «Riapri le iscrizioni» la pagina statica
  // non si ricostruisce, e senza modulo il visitatore vedrebbe «Iscrizioni aperte» e nessun modo di iscriversi. Finche' e' chiuso il
  // modulo resta nascosto (SoloSeRiaperto) e compare da solo alla riapertura.
  const conModulo = (c.stato === 'pubblicato' || c.stato === 'chiuso') && !c.datato

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: `${B}/` },
      { '@type': 'ListItem', position: 2, name: 'Concorsi', item: `${B}/concorsi` },
      { '@type': 'ListItem', position: 3, name: c.titolo, item: `${B}/concorsi/${c.slug}` },
    ],
  }

  return (
    <div className="container-tt conc-pagina pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      <nav aria-label="Percorso" className="meta-text flex flex-wrap items-center gap-1.5 pb-5 pt-5">
        <Link href="/concorsi" className="hover:text-primary">Concorsi</Link>
        <span aria-hidden="true">·</span>
        <span className="min-w-0 truncate" aria-current="page">{c.titolo}</span>
      </nav>

      {/* ===== Testata: immagine e dati essenziali ===== */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} alt={c.titolo} priorita larghezza={c.immagine_larghezza}
          className="aspect-[16/10] rounded-2xl lg:aspect-[4/3]" />
        <div className="min-w-0">
          {/* pagina statica: con il modulo (concorso pubblicato) badge e pulsante si allineano allo stato vero del gestionale */}
          {conModulo ? <BadgeFaseLive slug={c.slug} fase={fase} /> : <BadgeFase fase={fase} />}
          {premio && <p className="mt-4 font-cooper text-[13px] font-bold uppercase tracking-[.1em] text-primary">{premio}</p>}
          <h1 className="mt-1.5 font-cooper text-[30px] font-bold leading-9 tracking-[-.02em] text-ink sm:text-[40px] sm:leading-[48px]">{c.titolo}</h1>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {evento && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
              <Dato etichetta="Evento"><a href={evento.url} className="underline decoration-line underline-offset-4 hover:text-primary">{evento.titolo}</a></Dato>
            )}
            {luogo && <Dato etichetta="Luogo">{luogo}</Dato>}
            {quando && <Dato etichetta="Data dell'evento">{quando}</Dato>}
            {apre && fase === 'non_ancora' && <Dato etichetta="Apertura iscrizioni">{apre}</Dato>}
            {chiude && fase !== 'estratto' && <Dato etichetta="Chiusura iscrizioni">{chiude}</Dato>}
            {estrazione && <Dato etichetta="Estrazione">{estrazione}</Dato>}
          </dl>

          {conModulo && <AncoraPartecipa slug={c.slug} fase={fase} />}
        </div>
      </div>

      {/* ===== Descrizione ===== */}
      {c.descrizione && (
        <section aria-label="Descrizione del concorso" className="mt-10 max-w-[800px]">
          <div className="article-body" dangerouslySetInnerHTML={{ __html: declassaH1(htmlPulito(c.descrizione)) }} />
        </section>
      )}

      {/* ===== Premi ===== */}
      {c.premi.length > 0 && (
        <section aria-labelledby="conc-premi" className="mt-10">
          <div className="bordered-title"><h2 id="conc-premi" className="bt-heading">{fase === 'aperto' || fase === 'non_ancora' ? 'Cosa puoi vincere' : 'I premi'}</h2></div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.premi.map((p, i) => (
              <li key={`${p.ordine}-${i}`} className="rounded-xl border border-line bg-card p-4">
                <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">{etichettaOrdine(p)}</p>
                <p className="mt-1 font-cooper text-[19px] font-bold leading-6 text-ink">{p.descrizione}</p>
                {p.vincitori > 1 && <p className="mt-1 font-sans text-[14px] text-corpo">{p.vincitori} vincitori</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===== Vincitori (concorsi chiusi, estratti o datati) ===== */}
      {(fase === 'estratto' || c.stato === 'chiuso') && <Vincitori c={c} estratto={fase === 'estratto'} />}

      {/* ===== Galleria fotografica ===== */}
      {c.galleria_urls.length > 0 && (
        <section aria-labelledby="conc-galleria" className="mt-10">
          <div className="bordered-title"><h2 id="conc-galleria" className="bt-heading">Le foto</h2></div>
          <GalleriaConcorso foto={c.galleria_urls} titolo={c.titolo} />
        </section>
      )}

      {/* ===== Modulo di partecipazione ===== */}
      {conModulo && (
        <SoloSeRiaperto slug={c.slug} attivo={c.stato === 'chiuso'}>
        <section id="partecipa" aria-labelledby="conc-partecipa" className="mt-12 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
          <div className="bordered-title"><h2 id="conc-partecipa" className="bt-heading">Come partecipare</h2></div>
          <div className="max-w-[820px]">
            {/* concorso pubblicato ma con la chiusura gia' passata: niente istruzioni, il modulo dice com'e' messo (lo stato vero lo da' il gestionale) */}
            {fase !== 'scaduto' && (
              <SoloSeInCorso slug={c.slug}>
                <p className="mb-5 font-sans text-[16px] leading-6 text-corpo">
                  Accedi con il tuo account e compila il modulo entro la chiusura delle iscrizioni.
                  {c.quiz_a_passi
                    ? " Prima del modulo c'è un quiz con una domanda per volta: dopo ogni risposta vedi subito se è giusta e per partecipare servono tutte le risposte giuste."
                    : c.usa_quiz ? ' Nel modulo trovi anche le domande del concorso.' : ''}
                  {` Si partecipa una sola volta a ogni concorso. Tra una partecipazione e la successiva passano ${Math.round(INTERVALLO_ISCRIZIONI_MINUTI / 60)} ore.`}
                  {c.eta_minima > 0 && ` Per partecipare servono almeno ${c.eta_minima} anni.`}
                  {c.paesi_ammessi.length > 0 && ` Il concorso è aperto a chi risiede in: ${c.paesi_ammessi.join(', ')}.`}
                </p>
              </SoloSeInCorso>
            )}
            <FormPartecipazione
              slug={c.slug} usaQuiz={c.usa_quiz} quizAPassi={c.quiz_a_passi} domande={c.domande} sondaggio={c.sondaggio}
              etaMinima={c.eta_minima} paesiAmmessi={c.paesi_ammessi} termini={termini}
              estrazione={c.data_estrazione} lang="it"
            />
          </div>
        </section>
        </SoloSeRiaperto>
      )}

      {/* ===== Termini e condizioni (anche senza JavaScript); un concorso datato non ha iscrizioni, quindi niente termini ===== */}
      {termini && !c.datato && (
        <section aria-label="Termini e condizioni" className="mt-10 max-w-[820px]">
          <details className="rounded-xl border border-line bg-card">
            <summary className="cursor-pointer px-5 py-4 font-cooper text-[17px] font-bold leading-6 text-ink">{termini.titolo}</summary>
            <div className="article-body px-5 pb-5" dangerouslySetInnerHTML={{ __html: termini.contenuto }} />
          </details>
        </section>
      )}

      {/* ===== Altri concorsi ===== */}
      {altri.length > 0 && (
        <section aria-labelledby="conc-altri" className="mt-14">
          <div className="bordered-title">
            <h2 id="conc-altri" className="bt-heading">Altri concorsi attuali</h2>
            <Link href="/concorsi" className="leggi">Tutti i concorsi</Link>
          </div>
          <div className="grid gap-x-[30px] gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {altri.map(x => <CardAttuale key={x.id} c={x} fase={faseConcorso(x, adesso)} evento={eventoDelConcorso(x)} />)}
          </div>
        </section>
      )}
    </div>
  )
}
