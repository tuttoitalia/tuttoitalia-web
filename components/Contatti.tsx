import type { Lang } from '@/lib/i18n'
import ContattiForm, { CopiaBottone } from './ContattiForm'

// Pagina Contatti (ridisegno ottobre 2026): testata con filetto nero, occhiello rosso e titolo grande;
// sotto le pillole del motivo e il modulo in un riquadro bianco (ContattiForm, client), a destra
// la scheda scura con i recapiti di Tuttoitalia GmbH e la scheda «Vuoi fare pubblicità?».
// Su telefono una colonna sola.

const T: Record<Lang, {
  titolo: string; occhiello: string; h1: string; lead: string
  telefono: string; email: string; paese: string; mappa: string
  pubbSu: string; pubbT: string; pubbP: string; visitatori: string; italiani: string; pubbCta: string
}> = {
  it: {
    titolo: 'Scrivici', occhiello: 'Contatti', h1: 'Scrivi alla redazione',
    lead: 'Domande, richieste di intervista, un evento in programma in Svizzera: leggiamo ogni messaggio. Scegli il motivo, così arriva subito alla persona giusta.',
    telefono: 'Telefono', email: 'Email', paese: 'Svizzera', mappa: 'Apri in Google Maps',
    pubbSu: 'Per le aziende', pubbT: 'Vuoi fare pubblicità?', pubbP: 'Raggiungi gli italiani in Svizzera con articoli, newsletter e banner.',
    visitatori: 'Visitatori al mese', italiani: 'Italiani in Svizzera', pubbCta: 'Richiedi un preventivo',
  },
  de: {
    titolo: 'Schreib uns', occhiello: 'Kontakt', h1: 'Schreib der Redaktion',
    lead: 'Fragen, Interviewanfragen, eine Veranstaltung in der Schweiz: Wir lesen jede Nachricht. Wähle den Grund, damit sie sofort bei der richtigen Person ankommt.',
    telefono: 'Telefon', email: 'E-Mail', paese: 'Schweiz', mappa: 'In Google Maps öffnen',
    pubbSu: 'Für Unternehmen', pubbT: 'Möchtest du werben?', pubbP: 'Erreiche die Italienerinnen und Italiener in der Schweiz mit Artikeln, Newsletter und Bannern.',
    visitatori: 'Besucher pro Monat', italiani: 'Italiener in der Schweiz', pubbCta: 'Angebot anfordern',
  },
  fr: {
    titolo: 'Écrivez-nous', occhiello: 'Contact', h1: 'Écrivez à la rédaction',
    lead: 'Questions, demandes d’interview, un événement prévu en Suisse : nous lisons chaque message. Choisissez le motif pour qu’il arrive tout de suite à la bonne personne.',
    telefono: 'Téléphone', email: 'E-mail', paese: 'Suisse', mappa: 'Ouvrir dans Google Maps',
    pubbSu: 'Pour les entreprises', pubbT: 'Envie de faire de la publicité ?', pubbP: 'Touchez les Italiens de Suisse avec des articles, la newsletter et des bannières.',
    visitatori: 'Visiteurs par mois', italiani: 'Italiens en Suisse', pubbCta: 'Demander un devis',
  },
  en: {
    titolo: 'Write to us', occhiello: 'Contact', h1: 'Write to the newsroom',
    lead: 'Questions, interview requests, an upcoming event in Switzerland: we read every message. Choose the reason so it reaches the right person straight away.',
    telefono: 'Phone', email: 'Email', paese: 'Switzerland', mappa: 'Open in Google Maps',
    pubbSu: 'For businesses', pubbT: 'Want to advertise?', pubbP: 'Reach Italians in Switzerland with articles, newsletters and banners.',
    visitatori: 'Visitors per month', italiani: 'Italians in Switzerland', pubbCta: 'Request a quote',
  },
}

// titolo della scheda del browser (metadata delle pagine): resta quello di prima
export const CONTATTI_TITOLO = { it: T.it.titolo, de: T.de.titolo, fr: T.fr.titolo, en: T.en.titolo }

const MAPPA = 'https://www.google.com/maps/search/?api=1&query=Hermetschloostrasse%2077%2C%208048%20Z%C3%BCrich'
// la pagina Pubblicità esiste solo in italiano (/de/werbung ecc. vi rimandano con un 301)
const PUBBLICITA = '/pubblicita'

const IcTelefono = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
)
const IcEmail = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></svg>
)

export default function Contatti({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const voce = 'mt-[18px] pt-[18px] border-t border-white/[.12] grid grid-cols-[40px_minmax(0,1fr)_auto] gap-3 items-center'
  const ic = 'grid place-items-center w-10 h-10 rounded-xl bg-white/[.08] text-white'
  const etichetta = 'block font-sans font-bold text-[11.5px] tracking-[.1em] uppercase text-white/70'
  const valore = 'block font-sans font-bold text-[17px] text-white tabular-nums [overflow-wrap:anywhere] hover:underline underline-offset-4'

  return (
    <div className="container-tt pt-4 pb-16">
      <div className="mx-auto max-w-[1160px]">
        <header className="mt-[18px] pt-8 sm:pt-10 pb-2 border-t-[1.5px] border-[rgb(var(--hairline))]">
          <p className="font-sans font-bold text-[12px] tracking-[.14em] uppercase text-[#c8102e] dark:text-primary">{t.occhiello}</p>
          <h1 className="mt-2 font-sans font-black text-ink text-[38px] sm:text-[52px] lg:text-[60px] leading-none tracking-[-.035em] [text-wrap:balance]">{t.h1}</h1>
          <p className="mt-4 max-w-[60ch] font-sans text-[17px] sm:text-[18px] leading-[1.55] text-corpo">{t.lead}</p>
        </header>

        <ContattiForm lang={lang}>
          <section aria-labelledby="c-recapiti" className="relative overflow-hidden rounded-[22px] bg-night text-white p-[22px] sm:p-7 ring-1 ring-white/10">
            <h2 id="c-recapiti" className="font-sans font-black text-[22px] tracking-[-.02em] text-white">Tuttoitalia GmbH</h2>
            <address className="not-italic mt-1.5 font-sans text-[15px] leading-[1.5] text-white/75">Hermetschloostrasse 77<br />8048 Zürich · {t.paese}</address>

            <div className={voce}>
              <span className={ic}><IcTelefono /></span>
              <div className="min-w-0">
                <small className={etichetta}>{t.telefono}</small>
                <a href="tel:+41445063052" className={valore}>+41 (0)44 506 30 52</a>
              </div>
              <CopiaBottone valore="+41445063052" lang={lang} />
            </div>
            <div className={voce}>
              <span className={ic}><IcEmail /></span>
              <div className="min-w-0">
                <small className={etichetta}>{t.email}</small>
                <a href="mailto:info@tuttoitalia.ch" className={valore}>info@tuttoitalia.ch</a>
              </div>
              <CopiaBottone valore="info@tuttoitalia.ch" lang={lang} />
            </div>

            <a href={MAPPA} target="_blank" rel="noopener noreferrer"
              className="mt-[18px] mb-1 inline-flex items-center gap-1.5 min-h-[44px] font-sans font-bold text-[14.5px] text-white underline underline-offset-4 decoration-white/35 hover:decoration-white">
              {t.mappa}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></svg>
            </a>
            {/* filetto tricolore */}
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1"
              style={{ background: 'linear-gradient(90deg, #0a7343 0 33.3%, #ffffff 33.3% 66.6%, #c8102e 66.6%)' }} />
          </section>

          <section aria-labelledby="c-pubb" className="mt-4 rounded-[22px] border border-line bg-ink/[.035] p-[22px] sm:p-6">
            <p className="font-sans font-bold text-[12px] tracking-[.14em] uppercase text-[#c8102e] dark:text-primary">{t.pubbSu}</p>
            <h2 id="c-pubb" className="mt-1.5 font-sans font-black text-[22px] tracking-[-.02em] text-ink">{t.pubbT}</h2>
            <p className="mt-1.5 font-sans text-[15px] leading-[1.5] text-corpo">{t.pubbP}</p>
            <dl className="mt-[18px] grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-line bg-card px-3.5 py-3">
                <dt className="font-sans text-[12.5px] leading-4 text-meta">{t.visitatori}</dt>
                <dd className="mt-1 font-sans font-black text-[24px] tracking-[-.02em] text-ink tabular-nums">95&apos;000</dd>
              </div>
              <div className="rounded-xl border border-line bg-card px-3.5 py-3">
                <dt className="font-sans text-[12.5px] leading-4 text-meta">{t.italiani}</dt>
                <dd className="mt-1 font-sans font-black text-[24px] tracking-[-.02em] text-ink tabular-nums">650&apos;000+</dd>
              </div>
            </dl>
            <a href={PUBBLICITA}
              className="mt-[18px] inline-flex items-center gap-1.5 h-[46px] px-5 rounded-full border-[1.5px] border-ink text-ink font-sans font-bold text-[15px] hover:bg-ink hover:text-page transition-colors">
              {t.pubbCta}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
          </section>
        </ContattiForm>
      </div>
    </div>
  )
}
