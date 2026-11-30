// Pagina di un concorso, in tutte le lingue: /concorsi/<slug>, /wettbewerbe/<slug>, /concours/<slug>, /contests/<slug>.
// Le rotte in app/ sono solo ingressi. I testi del gestionale arrivano tradotti da concorsoInLingua (lib/concorsi-lingua.ts):
// faseConcorso, stato e iscrizioni lavorano sempre sul concorso originale (italiano).
import Link from '@/components/Link'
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
import { etichettaPremio, etichettaOrdine, fmtData, fmtDataEvento, fmtDataOra, partiZurigo, vincitoriMostrabili, type LangConc } from './formato'
import { TP, SITO, percorsoConc, alternateConc, LOCALE_OG } from './lingua'
import ImmagineConcorso from './ImmagineConcorso'
import { CardAttuale, doveQuando, luogoInLingua } from './CardConcorso'
import { BadgeFase } from './BadgeFase'
import { BadgeFaseLive, AncoraPartecipa } from './TestataLive'
import SoloSeInCorso, { SoloSeRiaperto } from './StatoLive'
import Vincitori from './Vincitori'
import GalleriaConcorso from './GalleriaConcorso'
import FormPartecipazione from './FormPartecipazione'
import ContoRovescia from './ContoRovescia'
import BarraPartecipa from './BarraPartecipa'
import { SeNonPartecipato } from './giaPartecipato'
import { imgW } from '@/lib/img'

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
  // spazio dopo ogni blocco: senza, il primo paragrafo si attaccava al seguente («tourIl celebre trio»)
  const corpo = decodifica(testoPiano(htmlPulito(c.descrizione).replace(/<h[1-6]\b[\s\S]*?<\/h[1-6]\s*>/gi, ' ').replace(/<\/(p|div|li|strong|b)\s*>|<br\s*\/?>/gi, '$& '), 1000)).replace(/\s{2,}/g, ' ').trim()
  const d = corpo.length > 155 ? corpo.slice(0, 154).trimEnd() + '…' : corpo
  if (d) return d
  const premio = etichettaPremio(c)
  const estr = fmtData(c.data_estrazione, lang)
  const entro160 = (s: string) => (s.length > 160 ? s.slice(0, 159).replace(/\s+\S*$/, '') + '…' : s)
  if (fase === 'estratto') {
    // dove e quando, se si sa: per le voci dell'archivio e' quello che distingue una pagina dall'altra (citta' nella lingua, 30.11.2026)
    const dove = [luogoInLingua(lang, c.luogo), fmtDataEvento(c.data_evento, lang)].filter(Boolean).join(', ')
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

/** Titolo per i motori nella lingua: titoloPagina (omonimi distinti con data, citta' e premio) con i testi tradotti. */
// Search Console, 29.10.2026: le quattro versioni di un concorso avevano lo stesso <title> («Il Volo») e Google
// ne teneva una sola («ha scelto una pagina canonica diversa»). La parola della lingua davanti le distingue.
// Dal 30.11.2026 anche davanti ai titoli SEO scritti a mano: «Nek», «Ligabue», «Eros Ramazzotti», «Marco Mengoni» e «La Grazia»
// erano uguali nelle 4 lingue. Non serve se il titolo dice gia' che e' un concorso («Concorso Laura Pausini a Ginevra»,
// «Gewinne Tickets für Angelo Branduardi», «Tuttoitalia-Wettbewerb»): «Gewinnspiel Gewinne Tickets» non si legge.
const PAROLA_CONCORSO: Record<LangConc, string> = { it: 'Concorso', de: 'Gewinnspiel', fr: 'Concours', en: 'Contest' }
const DICE_CONCORSO: Record<LangConc, RegExp> = {
  it: /^vinc(i|ete|ere)\b|concors[oi]/i,
  de: /^gewinne[nt]?\b|gewinnspiel|wettbewerb|verlosung/i,
  fr: /^gagne[rz]?\b|concours/i,
  en: /^win\b|contest|competition|giveaway/i,
}
function titoloInLingua(it: ConcorsoPubblico, c: ConcorsoPubblico, lang: LangConc): string {
  const t = titoloPagina(it, lang, c)
  return DICE_CONCORSO[lang].test(t) ? t : `${PAROLA_CONCORSO[lang]} ${t}`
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

// Pagine d'archivio (concorsi datati): l'anno accanto al titolo (Search Console, 30.11.2026: 133 h1 uguali per lingua, nove
// «Gianna Nannini» e otto «Nek»). Anno dell'evento, altrimenti dell'estrazione; niente se il titolo ha gia' un anno.
function annoArchivio(it: ConcorsoPubblico, titolo: string): string {
  if (!it.datato || /\b(19|20)\d{2}\b/.test(titolo)) return ''
  const anno = /^(\d{4})-\d{2}-\d{2}/.exec(it.data_evento || '')?.[1] || partiZurigo(it.data_estrazione)?.y
  return anno ? String(anno) : ''
}

// Il titolo della pagina e' l'unico h1: un h1 dentro il testo scritto nel gestionale diventa h2.
// I link scritti senza https:// («www.sito.ch») diventerebbero indirizzi relativi in 404 (30.11.2026).
const declassaH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2').replace(/href=(["'])www\./gi, 'href=$1https://www.')

// Design compatto (simulazione approvata da Cirano il 23.10.2026): scheda con locandina e dati essenziali,
// premi e vincitori insieme accanto al testo, termini chiusi in una riga, altri concorsi in card orizzontali.
const ICONE: Record<string, React.ReactNode> = {
  pin: <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  data: <path d="M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4" />,
  ora: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
  evento: <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM14 5v12" />,
}
function Dato({ etichetta, icona, children }: { etichetta: string; icona: keyof typeof ICONE; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 h-[18px] w-[18px] flex-none text-[#a8780a] dark:text-[#f2c84b]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONE[icona]}</svg>
      <div className="min-w-0">
        <dt className="font-sans text-[11px] font-bold uppercase tracking-[.09em] text-meta">{etichetta}</dt>
        <dd className="font-sans text-[15px] leading-[1.35] text-ink">{children}</dd>
      </div>
    </div>
  )
}

// Versione premium della pagina concorso (scelta da Cirano il 23.10.2026): carta e oro, conto alla rovescia,
// tre passi per partecipare e barra fissa sul telefono.
const NON_ANCORA: Record<LangConc, (d: string) => string> = {
  it: d => `Le iscrizioni non sono ancora aperte. Potrai partecipare a partire da ${d}.`,
  de: d => `Die Teilnahme ist noch nicht offen. Du kannst ab ${d} mitmachen.`,
  fr: d => `Les inscriptions ne sont pas encore ouvertes. Tu pourras participer à partir du ${d}.`,
  en: d => `Entries are not open yet. You can take part from ${d}.`,
}

const PREMIO_T: Record<LangConc, { kicker: string; allaChiusura: string; soloAccount: string; passi: [string, string][]; vincitori: (n: number) => string }> = {
  it: { kicker: 'Concorso tuttoItalia', allaChiusura: 'alla chiusura delle iscrizioni', soloAccount: 'Serve solo l\'account di tuttoItalia.ch', vincitori: n => `${n} ${n === 1 ? 'vincitore' : 'vincitori'}`,
    passi: [['Accedi', 'Entra con il tuo account di tuttoItalia.ch, o crealo in un minuto.'], ['Rispondi', 'Compila il modulo e rispondi alle domande del concorso.'], ['Incrocia le dita', 'Dopo l\'estrazione i vincitori ricevono un\'email.']] },
  de: { kicker: 'Wettbewerb tuttoItalia', allaChiusura: 'bis Teilnahmeschluss', soloAccount: 'Du brauchst nur ein Konto bei tuttoItalia.ch', vincitori: n => `${n} Gewinner`,
    passi: [['Anmelden', 'Melde dich mit deinem tuttoItalia.ch-Konto an oder erstelle es in einer Minute.'], ['Antworten', 'Füll das Formular aus und beantworte die Fragen des Wettbewerbs.'], ['Daumen drücken', 'Nach der Ziehung erhalten die Gewinner eine E-Mail.']] },
  fr: { kicker: 'Concours tuttoItalia', allaChiusura: 'avant la clôture des inscriptions', soloAccount: 'Il suffit d\'un compte tuttoItalia.ch', vincitori: n => `${n} ${n === 1 ? 'gagnant' : 'gagnants'}`,
    passi: [['Connecte-toi', 'Entre avec ton compte tuttoItalia.ch, ou crée-le en une minute.'], ['Réponds', 'Remplis le formulaire et réponds aux questions du concours.'], ['Croise les doigts', 'Après le tirage, les gagnants reçoivent un e-mail.']] },
  en: { kicker: 'tuttoItalia contest', allaChiusura: 'until entries close', soloAccount: 'All you need is a tuttoItalia.ch account', vincitori: n => `${n} ${n === 1 ? 'winner' : 'winners'}`,
    passi: [['Sign in', 'Use your tuttoItalia.ch account, or create one in a minute.'], ['Answer', 'Fill in the form and answer the contest questions.'], ['Fingers crossed', 'After the draw the winners receive an email.']] },
}

const EXTRA: Record<LangConc, { premiVinc: string; estratti: (n: number) => string; chiusoGuarda: string; aperti: string; altriAperti: string }> = {
  it: { premiVinc: 'Premi e vincitori', estratti: n => `${n} ${n === 1 ? 'vincitore estratto' : 'vincitori estratti'}.`, chiusoGuarda: 'Questo concorso è chiuso: guarda quelli aperti.', aperti: 'Concorsi aperti', altriAperti: 'Altri concorsi aperti' },
  de: { premiVinc: 'Preise und Gewinner', estratti: n => `${n} ${n === 1 ? 'Gewinner gezogen' : 'Gewinner gezogen'}.`, chiusoGuarda: 'Dieser Wettbewerb ist beendet: Hier sind die offenen.', aperti: 'Offene Wettbewerbe', altriAperti: 'Weitere offene Wettbewerbe' },
  fr: { premiVinc: 'Prix et gagnants', estratti: n => `${n} ${n === 1 ? 'gagnant tiré au sort' : 'gagnants tirés au sort'}.`, chiusoGuarda: 'Ce concours est terminé : voici ceux en cours.', aperti: 'Concours ouverts', altriAperti: 'Autres concours ouverts' },
  en: { premiVinc: 'Prizes and winners', estratti: n => `${n} ${n === 1 ? 'winner drawn' : 'winners drawn'}.`, chiusoGuarda: 'This contest is over: see the open ones.', aperti: 'Open contests', altriAperti: 'Other open contests' },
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
  const vinti = vincitoriMostrabili(c.vincitori_pubblici)
  const conVincitori = fase === 'estratto' || c.stato === 'chiuso'
  const PT = PREMIO_T[lang]
  const sfondo = c.immagine_url || evento?.immagine || null
  const totVincitori = c.premi.reduce((s, p) => s + (p.vincitori || 1), 0)
  const anno = annoArchivio(it, c.titolo)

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
    <div className={`container-tt conc-pagina pb-16 ${conModulo ? "max-lg:pb-28" : ""}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(breadcrumb)} />

      <nav aria-label={t.percorso} className="meta-text flex flex-wrap items-center gap-1.5 pb-5 pt-5">
        <Link href={elenco} className="hover:text-primary">{t.concorsi}</Link>
        <span aria-hidden="true">·</span>
        <span className="min-w-0 truncate" aria-current="page">{c.titolo}</span>
      </nav>

      {/* ===== Scheda: locandina in cornice d'oro e dati essenziali ===== */}
      <section className="relative isolate overflow-hidden rounded-[26px] border border-[#ecdcae] bg-card shadow-[0_30px_70px_-40px_rgba(120,86,0,.5)] dark:border-white/10 dark:shadow-none">
        {sfondo && <div aria-hidden className="absolute inset-0 -z-10 scale-125 bg-cover bg-center opacity-25 blur-[44px] saturate-[.9] dark:opacity-40 dark:brightness-[.5]" style={{ backgroundImage: `url("${imgW(sfondo, 480)}")` }} />}
        <div className="grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="relative mx-auto w-full max-w-[360px]">
            <ImmagineConcorso src={c.immagine_url} alternativa={evento?.immagine} alt={c.titolo} priorita larghezza={c.immagine_larghezza} riempi
              className="aspect-[4/5] rounded-[18px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.45)] outline outline-[1.5px] -outline-offset-[1.5px] outline-[#d9a520]/80" />
            <div className="absolute left-3 top-3">
              {/* pagina statica: con il modulo (concorso pubblicato) badge e pulsante si allineano allo stato vero del gestionale */}
              {conModulo ? <BadgeFaseLive slug={c.slug} fase={fase} lang={lang} /> : <BadgeFase fase={fase} lang={lang} />}
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-cooper text-[14px] font-bold uppercase tracking-[.14em] text-[#8a6400] dark:text-[#f2c84b]">★ {PT.kicker}</p>
            <h1 className="mt-2.5 font-cooper text-[38px] font-bold uppercase leading-[.92] text-ink sm:text-[60px]">
              {c.titolo}{anno && <> <span className="text-[#8a6400] dark:text-[#f2c84b]">{anno}</span></>}
            </h1>
            {(premio || totVincitori > 0) && (
              <p className="mt-4 inline-flex rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-4 py-2 font-cooper text-[19px] font-bold leading-none text-[#241800]">
                ★ {[premio, totVincitori > 0 ? PT.vincitori(totVincitori) : ''].filter(Boolean).join(' · ')}
              </p>
            )}
            <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {evento && evento.titolo.toLowerCase() !== it.titolo.toLowerCase() && evento.titolo.toLowerCase() !== c.titolo.toLowerCase() && (
                <Dato etichetta={t.evento} icona="evento"><a href={evento.url} className="underline decoration-line underline-offset-4 hover:text-primary">{evento.titolo}</a></Dato>
              )}
              {luogo && <Dato etichetta={t.luogo} icona="pin">{luogo}</Dato>}
              {quando && <Dato etichetta={t.dataEvento} icona="data">{quando}</Dato>}
              {apre && fase === 'non_ancora' && <Dato etichetta={t.aperturaIscr} icona="ora">{apre}</Dato>}
              {chiude && fase !== 'estratto' && <Dato etichetta={t.chiusuraIscr} icona="ora">{chiude}</Dato>}
              {estrazione && <Dato etichetta={t.estrazione} icona="ora">{estrazione}</Dato>}
            </dl>
            {conModulo && fase === 'aperto' && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <ContoRovescia quando={c.data_fine || c.data_estrazione} lang={lang} />
                <span className="font-sans text-[13.5px] text-meta">{PT.allaChiusura}</span>
              </div>
            )}
            {conModulo && fase === 'non_ancora' ? (
              // Iscrizioni non ancora aperte: al posto di «Come partecipare» la data di apertura (Cirano, 23.10.2026)
              <p className="mt-6 max-w-[560px] rounded-[14px] border border-[#ecd28a] bg-[#fff8e6] px-4 py-3 font-sans text-[16px] leading-6 text-[#2b2b2b] dark:border-white/15 dark:bg-white/5 dark:text-[#e7e2d6]">
                {NON_ANCORA[lang](fmtDataOra(c.data_inizio, lang, true))}
              </p>
            ) : conModulo ? (
              <div className="flex flex-wrap items-center gap-x-4">
                <AncoraPartecipa slug={c.slug} fase={fase} lang={lang} />
                {/* tolta la frase «Serve solo l'account di tuttoItalia.ch» (Cirano, 23.10.2026) */}
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[#fff8e6] px-4 py-3 dark:bg-white/5">
                <p className="font-sans text-[14.5px] text-corpo">
                  {vinti.length > 0 && <b className="text-ink">{EXTRA[lang].estratti(vinti.length)} </b>}
                  {EXTRA[lang].chiusoGuarda}
                </p>
                <Link href={elenco} className="conc-btn conc-btn-piccolo">{EXTRA[lang].aperti} ›</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== Testo accanto a premi e vincitori ===== */}
      {(c.descrizione || c.premi.length > 0 || conVincitori) && (
        <div className={`mt-4 grid gap-4 ${c.descrizione && (c.premi.length > 0 || conVincitori) ? 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : ''}`}>
          {c.descrizione && (
            <section aria-label={t.descrizioneConc} className="min-w-0 rounded-[18px] border border-[#ecdcae] bg-card px-5 py-5 dark:border-line sm:px-6">
              <div className="article-body [&>*:first-child]:mt-0 [&>*:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: declassaH1(htmlPulito(c.descrizione)) }} />
            </section>
          )}
          {(c.premi.length > 0 || conVincitori) && (
            <section aria-labelledby="conc-premi" className="min-w-0 rounded-[18px] border border-[#ecdcae] bg-card px-5 py-5 dark:border-line sm:px-6">
              <h2 id="conc-premi" className="mb-3 flex items-baseline gap-2.5 font-cooper text-[24px] font-bold leading-none text-ink">
                {conVincitori ? EXTRA[lang].premiVinc : (fase === 'aperto' || fase === 'non_ancora' ? t.cosaVincere : t.premi)}
              </h2>
              {c.premi.length > 0 && (
                <ul className="flex flex-wrap gap-2.5">
                  {c.premi.map((p, i) => (
                    <li key={`${p.ordine}-${i}`} className="flex min-w-[200px] flex-1 items-center gap-3 rounded-[14px] border border-[#ecd28a] bg-[#fff6dc] px-3.5 py-3 dark:border-[#5a4a1e] dark:bg-[#2a2414]">
                      <span className="grid h-[42px] w-[42px] flex-none place-items-center rounded-xl bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] font-cooper text-[17px] font-bold text-[#241800]">{i + 1}°</span>
                      <span className="min-w-0">
                        <span className="block font-cooper text-[20px] font-bold leading-[1.05] text-ink">{p.descrizione}</span>
                        <span className="block font-sans text-[13.5px] text-meta">{etichettaOrdine(p, lang)}{p.vincitori > 1 ? ` · ${t.vincitoriDi(p.vincitori)}` : ''}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {conVincitori && <Vincitori c={c} estratto={fase === 'estratto'} lang={lang} compatto />}
            </section>
          )}
        </div>
      )}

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
          <h2 id="conc-partecipa" className="mb-4 font-cooper text-[32px] font-bold uppercase leading-[.95] text-ink sm:text-[44px]">{t.comePartecipare}</h2>
          {fase !== 'scaduto' && (
            <SoloSeInCorso slug={c.slug}>
              <SeNonPartecipato slug={c.slug}>
              <ol className="mb-6 grid gap-3 md:grid-cols-3">
                {PT.passi.map(([ti, te], i) => (
                  <li key={ti} className="rounded-2xl border border-[#ecdcae] bg-card p-4 dark:border-line">
                    <b className="font-cooper text-[30px] leading-none text-[#a8780a] dark:text-[#f2c84b]">{i + 1}</b>
                    <p className="mt-1 font-cooper text-[20px] font-bold leading-6 text-ink">{ti}</p>
                    <p className="mt-0.5 font-sans text-[14px] leading-5 text-corpo">{te}</p>
                  </li>
                ))}
              </ol>
              </SeNonPartecipato>
            </SoloSeInCorso>
          )}
          <div className="max-w-[820px]">
            {/* concorso pubblicato ma con la chiusura gia' passata: niente istruzioni, il modulo dice com'e' messo (lo stato vero lo da' il gestionale) */}
            {fase !== 'scaduto' && (
              <SoloSeInCorso slug={c.slug}>
                <p className="mb-5 font-sans text-[14px] leading-6 text-meta">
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
              info={{ titolo: c.titolo, premio, luogo: luogo || '', immagine: c.immagine_url || evento?.immagine || null, elenco, url: `${SITO}${percorsoConc(lang, c.slug)}` }}
            />
          </div>
        </section>
        </SoloSeRiaperto>
      )}

      {/* ===== Termini e condizioni (anche senza JavaScript): solo dove c'e' il modulo per iscriversi. Search Console, 30.11.2026:
          i 4.100 caratteri del regolamento, uguali per tutti, restavano anche nei concorsi conclusi e le loro pagine italiane si
          somigliavano fino a 0,88. In un concorso finito non ci si iscrive piu' e il regolamento non serve. ===== */}
      {termini && conModulo && (
        <section id="termini" aria-label={t.terminiCondizioni} className="mt-4 scroll-mt-24">
          {lang === 'it' ? (
            <details className="rounded-[14px] border border-line bg-card">
              <summary className="cursor-pointer px-5 py-4 font-cooper text-[17px] font-bold leading-6 text-ink">{termini.titolo}</summary>
              <div className="article-body px-5 pb-5" dangerouslySetInnerHTML={{ __html: termini.contenuto }} />
            </details>
          ) : (
            // Nelle altre lingue il regolamento (solo italiano, uguale per tutti i concorsi) non si ripete nella pagina:
            // con 4.400 caratteri italiani contro poche righe tradotte, Google prendeva /contests, /concours e
            // /wettbewerbe per copie della pagina italiana (Search Console, 16.11.2026). Si legge nella pagina italiana.
            <div className="rounded-[14px] border border-line bg-card px-5 py-4">
              <p className="font-cooper text-[17px] font-bold leading-6 text-ink">{t.terminiCondizioni}</p>
              <p className="mt-1 font-sans text-[14px] leading-5 text-ink">
                {t.terminiSoloIt}{' '}
                <Link href={`${percorsoConc('it', c.slug)}#termini`} hrefLang="it" className="font-semibold text-ink underline underline-offset-2">{t.leggiTermini} ›</Link>
              </p>
            </div>
          )}
        </section>
      )}

      {conModulo && <BarraPartecipa slug={c.slug} fase={fase} chiude={c.data_fine || c.data_estrazione} premio={premio} lang={lang} />}

      {/* ===== Altri concorsi ===== */}
      {altri.length > 0 && (
        <section aria-labelledby="conc-altri" className="mt-12">
          <div className="bordered-title">
            <h2 id="conc-altri" className="bt-heading">{conModulo ? t.altriAttuali : EXTRA[lang].altriAperti}</h2>
            <Link href={elenco} className="leggi">{t.tutti}</Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {altri.map(x => <CardAttuale key={x.id} c={concorsoInLingua(x, lang)} fase={faseConcorso(x, adesso)} evento={eventoDelConcorso(x, lang)} lang={lang} />)}
          </div>
        </section>
      )}
    </div>
  )
}
