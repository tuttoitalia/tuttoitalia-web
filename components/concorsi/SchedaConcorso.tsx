// Pagina di un concorso, in tutte le lingue: /concorsi/<slug>, /wettbewerbe/<slug>, /concours/<slug>, /contests/<slug>.
// Le rotte in app/ sono solo ingressi. I testi del gestionale arrivano tradotti da concorsoInLingua (lib/concorsi-lingua.ts):
// faseConcorso, stato e iscrizioni lavorano sempre sul concorso originale (italiano).
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  tuttiConcorsi, concorsoBySlug, concorsiAttivi, faseConcorso, eventoDelConcorso, terminiDelConcorso, htmlPulito, titoloPagina,
  type FaseConcorso,
} from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { testoPiano } from '@/lib/eventi'
import { ldJson } from '@/lib/schema'
import { INTERVALLO_ISCRIZIONI_MINUTI, type ConcorsoPubblico } from './tipi'
import { etichettaPremio, etichettaOrdine, fmtData, fmtDataEvento, fmtDataOra, type LangConc } from './formato'
import { TP, SITO, percorsoConc, alternateConc, LOCALE_OG } from './lingua'
import ImmagineConcorso from './ImmagineConcorso'
import { CardAttuale, doveQuando } from './CardConcorso'
import { BadgeFase } from './BadgeFase'
import { BadgeFaseLive, AncoraPartecipa } from './TestataLive'
import SoloSeInCorso, { SoloSeRiaperto } from './StatoLive'
import Vincitori from './Vincitori'
import GalleriaConcorso from './GalleriaConcorso'
import FormPartecipazione from './FormPartecipazione'

// Segnaposto quando non c'e' ancora nessun concorso: l'export statico vuole almeno un percorso.
const VUOTO = 'nessun-concorso'

export function paramsSchedaConcorso() {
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
function descrizione(c: ConcorsoPubblico, fase: FaseConcorso, lang: LangConc): string {
  const t = TP[lang]
  if (c.seo_description) return c.seo_description
  const corpo = decodifica(testoPiano(htmlPulito(c.descrizione).replace(/<h[1-6]\b[\s\S]*?<\/h[1-6]\s*>/gi, ' '), 1000))
  const d = corpo.length > 155 ? corpo.slice(0, 154).trimEnd() + '…' : corpo
  if (d) return d
  const premio = etichettaPremio(c)
  const estr = fmtData(c.data_estrazione, lang)
  const entro160 = (s: string) => (s.length > 160 ? s.slice(0, 159).replace(/\s+\S*$/, '') + '…' : s)
  if (fase === 'estratto') {
    // dove e quando, se si sa: per le voci dell'archivio e' quello che distingue una pagina dall'altra
    const dove = [c.luogo, fmtDataEvento(c.data_evento, lang)].filter(Boolean).join(', ')
    return entro160(t.seoConcluso(c.titolo, dove))
  }
  // chiuso (o pubblicato ma scaduto): niente "partecipa gratis" nello snippet di una pagina dove non si puo' piu' partecipare
  if (fase === 'chiuso' || fase === 'scaduto') return entro160(t.seoChiuso(c.titolo, estr))
  return entro160(t.seoAperto(c.titolo, premio, estr))
}

/** Immagine per le anteprime social: solo indirizzi veri (http o https, oppure un file del sito come quelli dell'archivio storico), mai i dati incorporati. */
const immagineSocial = (c: ConcorsoPubblico, immagineEvento: string | null): string | null => {
  const u = [c.immagine_url, immagineEvento].find((x): x is string => !!x && (/^https?:\/\//i.test(x) || (x.startsWith('/') && !x.startsWith('//'))))
  return u ? (u.startsWith('/') ? `${SITO}${u}` : u) : null
}

/** Titolo per i motori nella lingua: come titoloPagina (data in piu' per i titoli doppi) ma con il titolo tradotto. */
function titoloInLingua(it: ConcorsoPubblico, c: ConcorsoPubblico, lang: LangConc): string {
  if (c.seo_title) return c.seo_title
  const base = titoloPagina({ ...it, seo_title: null }, lang)
  return base === it.titolo ? c.titolo : base.replace(it.titolo, c.titolo)
}

export function metadataSchedaConcorso(slug: string, lang: LangConc): Metadata {
  const it = concorsoBySlug(slug)
  if (!it) return { title: TP[lang].concorsi, robots: { index: false, follow: false } }
  const c = concorsoInLingua(it, lang)
  const fase = faseConcorso(it)
  const titolo = titoloInLingua(it, c, lang)
  const descr = descrizione(c, fase, lang)
  const img = immagineSocial(c, eventoDelConcorso(it)?.immagine ?? null)
  const url = `${SITO}${percorsoConc(lang, c.slug)}`
  return {
    title: titolo,
    description: descr,
    ...(c.seo_keywords.length ? { keywords: c.seo_keywords } : {}),
    alternates: { canonical: url, languages: alternateConc(c.slug) },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      title: titolo, description: descr, url, type: 'website', siteName: 'tuttoItalia.ch', locale: LOCALE_OG[lang],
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

export default function SchedaConcorso({ slug, lang }: { slug: string; lang: LangConc }) {
  const it = concorsoBySlug(slug)
  if (!it) notFound()
  const c = concorsoInLingua(it, lang)
  const t = TP[lang]

  const adesso = new Date()
  const fase = faseConcorso(it, adesso)
  const evento = eventoDelConcorso(it, lang)
  const termini = terminiDelConcorso(it)
  const premio = etichettaPremio(c)
  const { luogo, quando } = doveQuando(c, evento, lang)
  const apre = fmtDataOra(c.data_inizio, lang, true)
  const chiude = fmtDataOra(c.data_fine, lang, true)
  const estrazione = fmtDataOra(c.data_estrazione, lang, true)
  const altri = concorsiAttivi(adesso).filter(x => x.slug !== c.slug).slice(0, 3)
  const elenco = percorsoConc(lang)
  // un concorso datato (gia' concluso, inserito a mano o dall'archivio) non ha mai il modulo, qualunque sia lo stato scritto nel gestionale
  // Anche un concorso chiuso a mano (stato «chiuso») ha il modulo nella pagina: se lo staff preme «Riapri le iscrizioni» la pagina statica
  // non si ricostruisce, e senza modulo il visitatore vedrebbe «Iscrizioni aperte» e nessun modo di iscriversi. Finche' e' chiuso il
  // modulo resta nascosto (SoloSeRiaperto) e compare da solo alla riapertura.
  const conModulo = (c.stato === 'pubblicato' || c.stato === 'chiuso') && !c.datato

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: `${SITO}/` },
      { '@type': 'ListItem', position: 2, name: t.concorsi, item: `${SITO}${elenco}` },
      { '@type': 'ListItem', position: 3, name: c.titolo, item: `${SITO}${percorsoConc(lang, c.slug)}` },
    ],
  }

  return (
    <div className="container-tt conc-pagina pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      <nav aria-label={t.percorso} className="meta-text flex flex-wrap items-center gap-1.5 pb-5 pt-5">
        <Link href={elenco} className="hover:text-primary">{t.concorsi}</Link>
        <span aria-hidden="true">·</span>
        <span className="min-w-0 truncate" aria-current="page">{c.titolo}</span>
      </nav>

      {/* ===== Testata: immagine e dati essenziali ===== */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} alt={c.titolo} priorita larghezza={c.immagine_larghezza}
          className="aspect-[16/10] rounded-2xl lg:aspect-[4/3]" />
        <div className="min-w-0">
          {/* pagina statica: con il modulo (concorso pubblicato) badge e pulsante si allineano allo stato vero del gestionale */}
          {conModulo ? <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} /> : <BadgeFase fase={fase} lang={lang} />}
          {premio && <p className="mt-4 font-cooper text-[13px] font-bold uppercase tracking-[.1em] text-primary">{premio}</p>}
          <h1 className="mt-1.5 font-cooper text-[30px] font-bold leading-9 tracking-[-.02em] text-ink sm:text-[40px] sm:leading-[48px]">{c.titolo}</h1>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {evento && evento.titolo.toLowerCase() !== it.titolo.toLowerCase() && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
              <Dato etichetta={t.evento}><a href={evento.url} className="underline decoration-line underline-offset-4 hover:text-primary">{evento.titolo}</a></Dato>
            )}
            {luogo && <Dato etichetta={t.luogo}>{luogo}</Dato>}
            {quando && <Dato etichetta={t.dataEvento}>{quando}</Dato>}
            {apre && fase === 'non_ancora' && <Dato etichetta={t.aperturaIscr}>{apre}</Dato>}
            {chiude && fase !== 'estratto' && <Dato etichetta={t.chiusuraIscr}>{chiude}</Dato>}
            {estrazione && <Dato etichetta={t.estrazione}>{estrazione}</Dato>}
          </dl>

          {conModulo && <AncoraPartecipa slug={c.slug} fase={fase} lang={lang} />}
        </div>
      </div>

      {/* ===== Descrizione ===== */}
      {c.descrizione && (
        <section aria-label={t.descrizioneConc} className="mt-10 max-w-[800px]">
          <div className="article-body" dangerouslySetInnerHTML={{ __html: declassaH1(htmlPulito(c.descrizione)) }} />
        </section>
      )}

      {/* ===== Premi ===== */}
      {c.premi.length > 0 && (
        <section aria-labelledby="conc-premi" className="mt-10">
          <div className="bordered-title"><h2 id="conc-premi" className="bt-heading">{fase === 'aperto' || fase === 'non_ancora' ? t.cosaVincere : t.premi}</h2></div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.premi.map((p, i) => (
              <li key={`${p.ordine}-${i}`} className="rounded-xl border border-line bg-card p-4">
                <p className="font-sans text-[12px] font-bold uppercase tracking-[.08em] text-meta">{etichettaOrdine(p, lang)}</p>
                <p className="mt-1 font-cooper text-[19px] font-bold leading-6 text-ink">{p.descrizione}</p>
                {p.vincitori > 1 && <p className="mt-1 font-sans text-[14px] text-corpo">{t.vincitoriDi(p.vincitori)}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===== Vincitori (concorsi chiusi, estratti o datati) ===== */}
      {(fase === 'estratto' || c.stato === 'chiuso') && <Vincitori c={c} estratto={fase === 'estratto'} lang={lang} />}

      {/* ===== Galleria fotografica ===== */}
      {c.galleria_urls.length > 0 && (
        <section aria-labelledby="conc-galleria" className="mt-10">
          <div className="bordered-title"><h2 id="conc-galleria" className="bt-heading">{t.foto}</h2></div>
          <GalleriaConcorso foto={c.galleria_urls} titolo={c.titolo} />
        </section>
      )}

      {/* ===== Modulo di partecipazione ===== */}
      {conModulo && (
        <SoloSeRiaperto slug={c.slug} attivo={c.stato === 'chiuso'}>
        <section id="partecipa" aria-labelledby="conc-partecipa" className="mt-12 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
          <div className="bordered-title"><h2 id="conc-partecipa" className="bt-heading">{t.comePartecipare}</h2></div>
          <div className="max-w-[820px]">
            {/* concorso pubblicato ma con la chiusura gia' passata: niente istruzioni, il modulo dice com'e' messo (lo stato vero lo da' il gestionale) */}
            {fase !== 'scaduto' && (
              <SoloSeInCorso slug={c.slug}>
                <p className="mb-5 font-sans text-[16px] leading-6 text-corpo">
                  {t.regolePartecipa}
                  {c.quiz_a_passi ? t.quizPassi : c.usa_quiz ? t.quizModulo : ''}
                  {t.unaVolta(Math.round(INTERVALLO_ISCRIZIONI_MINUTI / 60))}
                  {c.eta_minima > 0 && t.etaMinima(c.eta_minima)}
                  {c.paesi_ammessi.length > 0 && t.paesi(c.paesi_ammessi.join(', '))}
                </p>
              </SoloSeInCorso>
            )}
            <FormPartecipazione
              slug={c.slug} usaQuiz={c.usa_quiz} quizAPassi={c.quiz_a_passi} domande={c.domande} sondaggio={c.sondaggio}
              etaMinima={c.eta_minima} paesiAmmessi={c.paesi_ammessi} termini={termini}
              estrazione={c.data_estrazione} lang={lang}
            />
          </div>
        </section>
        </SoloSeRiaperto>
      )}

      {/* ===== Termini e condizioni (anche senza JavaScript); un concorso datato non ha iscrizioni, quindi niente termini ===== */}
      {termini && !c.datato && (
        <section aria-label={t.terminiCondizioni} className="mt-10 max-w-[820px]">
          <details className="rounded-xl border border-line bg-card">
            <summary className="cursor-pointer px-5 py-4 font-cooper text-[17px] font-bold leading-6 text-ink">{lang === 'it' ? termini.titolo : t.terminiCondizioni}</summary>
            {t.terminiSoloIt && <p className="px-5 font-sans text-[14px] leading-5 text-meta">{t.terminiSoloIt}</p>}
            <div className="article-body px-5 pb-5" lang="it" dangerouslySetInnerHTML={{ __html: termini.contenuto }} />
          </details>
        </section>
      )}

      {/* ===== Altri concorsi ===== */}
      {altri.length > 0 && (
        <section aria-labelledby="conc-altri" className="mt-14">
          <div className="bordered-title">
            <h2 id="conc-altri" className="bt-heading">{t.altriAttuali}</h2>
            <Link href={elenco} className="leggi">{t.tutti}</Link>
          </div>
          <div className="grid gap-x-[30px] gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {altri.map(x => <CardAttuale key={x.id} c={concorsoInLingua(x, lang)} fase={faseConcorso(x, adesso)} evento={eventoDelConcorso(x, lang)} lang={lang} />)}
          </div>
        </section>
      )}
    </div>
  )
}
