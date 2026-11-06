'use client'
// Struttura comune delle due pagine Lavoro, «Offerte di lavoro» e «Cerco lavoro», nello stile dei siti
// di annunci (variante B2 della simulazione «Lavoro: varianti premium», scelta da Cirano il 30.10.2026):
// barra con ricerca, tipo di annuncio, luogo e «Inserisci annuncio»; categorie a schede; fondo grigio
// chiaro, filtri a sinistra in un riquadro bianco e annunci a schede su tre colonne.
import { useState, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { PREF } from '@/lib/lavoro'

export const TLL: Record<Lang, {
  cantone: string; settore: string; tuttiSettori: string; tutta: string; orario: string; filtri: string; azzera: string; cerca: string
  fasciaOfferte: { titolo: string; sotto: string; cta: string }; fasciaCerco: { titolo: string; sotto: string; cta: string }
  profili: (n: number) => string; scriviA: (nome: string) => string; scrivi: string; grado: string; lingue: string; settoreBreve: string
  lavoro: string; offerte: string; cercoLavoro: string; h1Offerte: string; h1Cerco: string; inserisci: string; cosaCerchi: string
  tipo: string; offro: string; cerco: string; salvaRicerca: string; invitoTitolo: string; invitoSub: string; mostraFiltri: string
}> = {
  it: { cantone: 'Cantone', settore: 'Settore', tuttiSettori: 'Tutti i settori', tutta: 'Tutta la Svizzera', orario: 'Orario', filtri: 'Filtri', azzera: 'Togli i filtri', cerca: 'Cerca',
    fasciaOfferte: { titolo: 'Cerchi personale? Pubblica un’offerta gratis', sotto: 'Di solito online in giornata, sul sito, nella newsletter e sui social. I CV arrivano nella vostra email.', cta: 'Pubblica un’offerta' },
    fasciaCerco: { titolo: 'Cerchi lavoro? Pubblica il tuo profilo gratis', sotto: 'Le aziende ti scrivono su tuttoitalia.ch: email e telefono restano privati.', cta: 'Pubblica il profilo' },
    profili: n => (n === 1 ? '1 profilo' : `${n} profili`), scriviA: n => `Scrivi a ${n}`, scrivi: 'Scrivi', grado: 'Grado', lingue: 'Lingue', settoreBreve: 'Settore',
    lavoro: 'Lavoro', offerte: 'Offerte di lavoro', cercoLavoro: 'Cerco lavoro', h1Offerte: 'Offerte di lavoro in Svizzera', h1Cerco: 'Persone che cercano lavoro in Svizzera',
    inserisci: 'Inserisci annuncio', cosaCerchi: 'Cosa cerchi?', tipo: 'Tipo di annuncio', offro: 'Offro lavoro', cerco: 'Cerco lavoro', salvaRicerca: 'Salva ricerca',
    invitoTitolo: 'Hai un posto da offrire o cerchi lavoro?', invitoSub: 'Inserisci l’annuncio gratis: lo vedono gli oltre 650’000 italiani che vivono in Svizzera.', mostraFiltri: 'Filtri' },
  de: { cantone: 'Kanton', settore: 'Branche', tuttiSettori: 'Alle Branchen', tutta: 'Ganze Schweiz', orario: 'Pensum', filtri: 'Filter', azzera: 'Filter entfernen', cerca: 'Suchen',
    fasciaOfferte: { titolo: 'Suchen Sie Personal? Stelleninserat gratis aufgeben', sotto: 'Meist am selben Tag online, auf der Website, im Newsletter und in den sozialen Medien. Lebensläufe direkt per E-Mail.', cta: 'Inserat aufgeben' },
    fasciaCerco: { titolo: 'Suchen Sie eine Stelle? Profil gratis veröffentlichen', sotto: 'Firmen schreiben Ihnen über tuttoitalia.ch: E-Mail und Telefon bleiben privat.', cta: 'Profil veröffentlichen' },
    profili: n => (n === 1 ? '1 Profil' : `${n} Profile`), scriviA: n => `${n} schreiben`, scrivi: 'Schreiben', grado: 'Pensum', lingue: 'Sprachen', settoreBreve: 'Branche',
    lavoro: 'Jobs', offerte: 'Stellenangebote', cercoLavoro: 'Suche Stelle', h1Offerte: 'Stellenangebote in der Schweiz', h1Cerco: 'Stellensuchende in der Schweiz',
    inserisci: 'Inserat aufgeben', cosaCerchi: 'Was suchen Sie?', tipo: 'Art des Inserats', offro: 'Biete Stelle', cerco: 'Suche Stelle', salvaRicerca: 'Suche speichern',
    invitoTitolo: 'Haben Sie eine Stelle zu vergeben oder suchen Sie Arbeit?', invitoSub: 'Inserat gratis aufgeben: Es erreicht die über 650’000 Italienerinnen und Italiener in der Schweiz.', mostraFiltri: 'Filter' },
  fr: { cantone: 'Canton', settore: 'Secteur', tuttiSettori: 'Tous les secteurs', tutta: 'Toute la Suisse', orario: 'Horaire', filtri: 'Filtres', azzera: 'Retirer les filtres', cerca: 'Rechercher',
    fasciaOfferte: { titolo: 'Vous cherchez du personnel ? Publiez une offre gratuitement', sotto: 'En ligne en général le jour même, sur le site, dans la newsletter et sur les réseaux sociaux. Les CV arrivent par e-mail.', cta: 'Publier une offre' },
    fasciaCerco: { titolo: 'Vous cherchez un emploi ? Publiez votre profil gratuitement', sotto: 'Les entreprises vous écrivent sur tuttoitalia.ch : e-mail et téléphone restent privés.', cta: 'Publier le profil' },
    profili: n => (n === 1 ? '1 profil' : `${n} profils`), scriviA: n => `Écrire à ${n}`, scrivi: 'Écrire', grado: 'Taux', lingue: 'Langues', settoreBreve: 'Secteur',
    lavoro: 'Emploi', offerte: 'Offres d’emploi', cercoLavoro: 'Je cherche un emploi', h1Offerte: 'Offres d’emploi en Suisse', h1Cerco: 'Personnes qui cherchent un emploi en Suisse',
    inserisci: 'Publier une annonce', cosaCerchi: 'Que cherchez-vous ?', tipo: 'Type d’annonce', offro: 'J’offre un emploi', cerco: 'Je cherche un emploi', salvaRicerca: 'Enregistrer la recherche',
    invitoTitolo: 'Vous avez un poste à offrir ou vous cherchez du travail ?', invitoSub: 'Publiez l’annonce gratuitement : elle est vue par plus de 650’000 Italiens vivant en Suisse.', mostraFiltri: 'Filtres' },
  en: { cantone: 'Canton', settore: 'Sector', tuttiSettori: 'All sectors', tutta: 'All of Switzerland', orario: 'Hours', filtri: 'Filters', azzera: 'Clear filters', cerca: 'Search',
    fasciaOfferte: { titolo: 'Hiring? Post a job for free', sotto: 'Usually online the same day, on the site, in the newsletter and on social media. CVs straight to your email.', cta: 'Post a job' },
    fasciaCerco: { titolo: 'Looking for work? Publish your profile for free', sotto: 'Companies write to you on tuttoitalia.ch: your email and phone stay private.', cta: 'Publish your profile' },
    profili: n => (n === 1 ? '1 profile' : `${n} profiles`), scriviA: n => `Write to ${n}`, scrivi: 'Write', grado: 'Workload', lingue: 'Languages', settoreBreve: 'Sector',
    lavoro: 'Jobs', offerte: 'Job offers', cercoLavoro: 'Looking for work', h1Offerte: 'Job offers in Switzerland', h1Cerco: 'People looking for work in Switzerland',
    inserisci: 'Post an ad', cosaCerchi: 'What are you looking for?', tipo: 'Type of ad', offro: 'Offering a job', cerco: 'Looking for work', salvaRicerca: 'Save search',
    invitoTitolo: 'Have a job to offer or looking for work?', invitoSub: 'Post your ad for free: it reaches the more than 650,000 Italians living in Switzerland.', mostraFiltri: 'Filters' },
}

// Fondo grigio a tutta larghezza senza allargare la pagina: ombra piena di 100vmax ai lati,
// tagliata sopra e sotto da clip-path (con 100vw comparirebbe la barra orizzontale).
const FONDO_PAGINA = 'bg-[#f2f2f0] dark:bg-line/20 shadow-[0_0_0_100vmax_#f2f2f0] dark:shadow-[0_0_0_100vmax_rgb(var(--line)/0.2)] [clip-path:inset(0_-100vmax)]'
const FONDO_BARRA = 'shadow-[0_0_0_100vmax_rgb(var(--card)),0_1px_0_100vmax_rgb(var(--line))] [clip-path:inset(0_-100vmax_-1px)]'

const lente = <svg aria-hidden viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.3"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
const spillo = <svg aria-hidden viewBox="0 0 24 24" className="w-[17px] h-[17px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>

/** Tutta la pagina su fondo grigio chiaro (dentro .container-tt). */
export function PaginaAnnunci({ children }: { children: ReactNode }) {
  return <div className={`mt-3.5 pb-14 ${FONDO_PAGINA}`}>{children}</div>
}

/**
 * Barra in alto: ricerca libera, tipo di annuncio (porta all'altra pagina), luogo, lente e
 * «Inserisci annuncio»; sotto le categorie a schede (Offerte, Cerco lavoro e i settori).
 */
export function BarraAnnunci({ lang, attiva, q, onQ, onInvio, luogo, inserisci, settori }: {
  lang: Lang; attiva: 'offerte' | 'cerco'; q: string; onQ: (v: string) => void; onInvio?: () => void
  luogo: { valore: string; onCambia: (v: string) => void; opzioni: [string, string][] }
  inserisci: { href?: string; onClick?: () => void }
  settori: { valore: string; onCambia: (v: string) => void; opzioni: [string, string][] }
}) {
  const l = TLL[lang]
  const hrefOfferte = `${PREF[lang]}/lavoro`, hrefCerco = `${PREF[lang]}/lavoro/cerco`
  const vai = (v: string) => { if (v !== attiva) window.location.href = v === 'cerco' ? hrefCerco : hrefOfferte }
  const btnInserisci = 'inline-flex flex-none items-center justify-center gap-2 rounded-xl bg-primary px-5 min-h-[52px] font-cooper font-bold text-[15.5px] text-white hover:brightness-110 transition'
  const piu = <svg aria-hidden viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M12 5v14M5 12h14" /></svg>
  const scheda = (on: boolean) => `shrink-0 whitespace-nowrap border-b-[3px] py-3 font-cooper font-semibold text-[14.5px] transition-colors ${on ? 'border-primary text-ink' : 'border-transparent text-corpo hover:text-ink'}`
  return (
    <div className={`relative z-20 bg-card ${FONDO_BARRA}`}>
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-4 pb-1">
        <form role="search" className="flex-1 min-w-0 flex flex-col sm:flex-row rounded-xl border-[1.5px] border-line bg-card overflow-hidden focus-within:border-ink"
          onSubmit={e => { e.preventDefault(); onInvio?.(); (document.activeElement as HTMLElement | null)?.blur() }}>
          <label className="flex flex-[3] items-center gap-2.5 px-3.5 min-h-[52px] text-meta">
            {lente}
            <span className="sr-only">{l.cosaCerchi}</span>
            <input type="search" value={q} onChange={e => onQ(e.target.value)} placeholder={l.cosaCerchi} enterKeyHint="search"
              className="w-full min-w-0 bg-transparent font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none" />
          </label>
          <label className="flex flex-[1.4] items-center px-3 min-h-[48px] border-t sm:border-t-0 sm:border-l border-line">
            <span className="sr-only">{l.tipo}</span>
            <select value={attiva} onChange={e => vai(e.target.value)} className="w-full cursor-pointer bg-transparent font-sans text-[15px] text-ink focus:outline-none">
              <option value="offerte">{l.offerte}</option>
              <option value="cerco">{l.cercoLavoro}</option>
            </select>
          </label>
          <label className="flex flex-[1.6] items-center gap-2 px-3 min-h-[48px] border-t sm:border-t-0 sm:border-l border-line">
            {spillo}
            <span className="sr-only">{l.cantone}</span>
            <select value={luogo.valore} onChange={e => luogo.onCambia(e.target.value)} className="w-full min-w-0 cursor-pointer bg-transparent font-sans text-[15px] text-ink focus:outline-none">
              <option value="">{l.tutta}</option>
              {luogo.opzioni.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          <button type="submit" aria-label={l.cerca} className="flex items-center justify-center gap-2 bg-ink text-page min-h-[48px] sm:w-[58px] font-cooper font-bold text-[15px] hover:bg-primary transition-colors">
            {lente}<span className="sm:sr-only">{l.cerca}</span>
          </button>
        </form>
        {inserisci.href
          ? <a href={inserisci.href} className={btnInserisci}>{piu}{l.inserisci}</a>
          : <button type="button" onClick={inserisci.onClick} className={btnInserisci}>{piu}{l.inserisci}</button>}
      </div>
      <nav aria-label={l.lavoro} className="flex gap-6 overflow-x-auto no-scrollbar">
        <a href={hrefOfferte} aria-current={attiva === 'offerte' && !settori.valore ? 'page' : undefined} className={scheda(attiva === 'offerte' && !settori.valore)}>{l.offerte}</a>
        <a href={hrefCerco} aria-current={attiva === 'cerco' && !settori.valore ? 'page' : undefined} className={scheda(attiva === 'cerco' && !settori.valore)}>{l.cercoLavoro}</a>
        <span aria-hidden className="my-3 w-px flex-none bg-line" />
        {settori.opzioni.map(([v, t]) => (
          <button key={v} type="button" onClick={() => settori.onCambia(settori.valore === v ? '' : v)} aria-pressed={settori.valore === v} className={scheda(settori.valore === v)}>{t}</button>
        ))}
      </nav>
    </div>
  )
}

/** Percorso, titolo con il numero di annunci e azioni a destra. */
export function IntestazioneAnnunci({ lang, attiva, luogo, titolo, conteggio, azioni }: {
  lang: Lang; attiva: 'offerte' | 'cerco'; luogo: string; titolo: string; conteggio: string; azioni?: ReactNode
}) {
  const l = TLL[lang]
  return (
    <div className="pt-5 pb-4">
      <p className="font-sans text-[13.5px] text-corpo">
        <a href={`${PREF[lang]}/lavoro`} className="hover:text-primary">{l.lavoro}</a> › {attiva === 'cerco' ? l.cercoLavoro : l.offerte} › {luogo}
      </p>
      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h1 className="font-cooper font-bold text-ink text-[26px] sm:text-[30px] leading-tight tracking-[-0.02em]">
          {titolo} <span className="font-semibold text-corpo text-[18px] sm:text-[20px] tracking-normal whitespace-nowrap" aria-live="polite">{conteggio}</span>
        </h1>
        {azioni && <div className="flex flex-wrap items-center gap-2">{azioni}</div>}
      </div>
    </div>
  )
}

/** Bottone a pillola verde «Salva ricerca» (porta agli avvisi via email). */
export function BottoneSalvaRicerca({ lang, href }: { lang: Lang; href: string }) {
  return (
    <a href={href} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-green-700 dark:border-[rgb(var(--ev-verde))] bg-card px-3.5 py-2 font-cooper font-bold text-[14px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))] hover:bg-green-700 dark:hover:bg-green-700 hover:text-white transition-colors">
      <svg aria-hidden viewBox="0 0 24 24" className="w-[15px] h-[15px]" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
      {TLL[lang].salvaRicerca}
    </a>
  )
}

/** Filtri a sinistra in un riquadro bianco; sul telefono si aprono dal bottone «Filtri». */
export function ColonneAnnunci({ lang, filtri, attivi, sotto, children }: { lang: Lang; filtri: ReactNode; attivi?: number; sotto?: ReactNode; children: ReactNode }) {
  const [aperti, setAperti] = useState(false)
  const l = TLL[lang]
  return (
    <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6 lg:items-start">
      <div className="lg:hidden mb-4">
        <button type="button" onClick={() => setAperti(a => !a)} aria-expanded={aperti}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2.5 font-cooper font-bold text-[14.5px] text-ink">
          <svg aria-hidden viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
          {l.mostraFiltri}{attivi ? ` (${attivi})` : ''}
        </button>
      </div>
      <aside aria-label={l.filtri} className={`${aperti ? 'grid' : 'hidden'} lg:grid gap-4 mb-5 lg:mb-0 min-w-0`}>
        <div className="rounded-2xl bg-card p-[18px] grid gap-5 min-w-0">{filtri}</div>
        {sotto}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** Gruppo di scelte a pallino (una sola attiva). */
export function GruppoScelte({ titolo, valore, onCambia, opzioni, tutte }: { titolo: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][]; tutte?: string }) {
  const voci: [string, string][] = tutte ? [['', tutte], ...opzioni] : opzioni
  return (
    <fieldset className="grid gap-0.5 min-w-0">
      <legend className="mb-2 font-cooper font-bold text-[15px] text-ink">{titolo}</legend>
      {voci.map(([v, t]) => (
        <label key={v || 'tutte'} className="flex items-center gap-2.5 rounded-lg px-1 py-1.5 font-sans text-[14.5px] text-ink cursor-pointer hover:bg-line/40">
          <input type="radio" checked={valore === v} onChange={() => onCambia(v)} className="w-[18px] h-[18px] flex-none accent-[#c30d0d]" />
          <span className="min-w-0">{t}</span>
        </label>
      ))}
    </fieldset>
  )
}

/** Tipo di annuncio: due link a pallino (Offro lavoro / Cerco lavoro). */
export function TipoAnnuncio({ lang, attiva }: { lang: Lang; attiva: 'offerte' | 'cerco' }) {
  const l = TLL[lang]
  const voce = (k: 'offerte' | 'cerco', href: string, testo: string) => (
    <a href={href} aria-current={attiva === k ? 'page' : undefined} className="flex items-center gap-2.5 rounded-lg px-1 py-1.5 font-sans text-[14.5px] text-ink hover:bg-line/40">
      <span aria-hidden className={`grid h-[18px] w-[18px] flex-none place-items-center rounded-full border-2 ${attiva === k ? 'border-primary' : 'border-meta/60'}`}>
        {attiva === k && <span className="h-2 w-2 rounded-full bg-primary" />}
      </span>
      {testo}
    </a>
  )
  return (
    <div className="grid gap-0.5">
      <p className="mb-2 font-cooper font-bold text-[15px] text-ink">{l.tipo}</p>
      {voce('offerte', `${PREF[lang]}/lavoro`, l.offro)}
      {voce('cerco', `${PREF[lang]}/lavoro/cerco`, l.cerco)}
    </div>
  )
}

// Fondi chiari delle schede, scelti dal nome (stesso annuncio, stesso colore).
const FONDI = ['bg-[#eef6f1]', 'bg-[#fdf1e7]', 'bg-[#eef1f8]', 'bg-[#f6eef6]', 'bg-[#f3f2ee]', 'bg-[#eaf5f6]']
export const fondoDa = (s: string) => FONDI[[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % FONDI.length]

/** Scheda annuncio: riquadro colorato con logo o iniziali, etichetta e cuore; sotto titolo, riga verde, autore, luogo e data. */
export function SchedaAnnuncio({ titolo, href, onApri, figura, fondo, etichetta, riga, chi, luogo, quando, salva }: {
  titolo: string; href?: string; onApri?: () => void; figura: ReactNode; fondo: string; etichetta?: string | null
  riga?: string | null; chi?: string | null; luogo?: string | null; quando: string
  salva?: { attivo: boolean; onClick: () => void; etichetta: string }
}) {
  const estendi = "after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus:outline-none focus-visible:underline"
  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition hover:border-ink hover:shadow-[0_10px_30px_rgba(20,16,10,.10)]">
      <div className={`relative grid aspect-[16/9] place-items-center ${fondo} dark:bg-line/40`}>
        {figura}
        {etichetta && <span className="absolute left-3 top-3 rounded-md bg-primary px-2 py-1 font-cooper font-bold text-[11px] leading-none tracking-[.08em] uppercase text-white">{etichetta}</span>}
        {salva && (
          <button type="button" onClick={salva.onClick} aria-pressed={salva.attivo} aria-label={salva.etichetta}
            className={`absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full shadow-sm transition-colors ${salva.attivo ? 'bg-primary text-white' : 'bg-card text-ink hover:text-primary'}`}>
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill={salva.attivo ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-4 pt-3.5 pb-4">
        <h2 className="font-cooper font-bold text-ink text-[17px] leading-snug group-hover:text-primary transition-colors">
          {href ? <a href={href} className={estendi}>{titolo}</a> : <button type="button" onClick={onApri} className={`text-left ${estendi}`}>{titolo}</button>}
        </h2>
        {riga && <p className="font-cooper font-bold text-[15.5px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{riga}</p>}
        {chi && <p className="font-sans text-[14px] text-corpo truncate">{chi}</p>}
        <p className="mt-auto pt-2.5 flex items-center justify-between gap-3 font-sans text-[13px] text-meta">
          <span className="truncate">{luogo}</span><span className="flex-none">{quando}</span>
        </p>
      </div>
    </article>
  )
}

/** Griglia delle schede (tre colonne sul computer). */
export function GrigliaAnnunci({ children }: { children: ReactNode }) {
  return <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">{children}</ul>
}

/** Invito in fondo: inserire l'annuncio gratis. */
export function InvitoInserisci({ lang, href, onClick }: { lang: Lang; href?: string; onClick?: () => void }) {
  const l = TLL[lang]
  const btn = 'flex-none inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 font-cooper font-bold text-[15px] text-white hover:brightness-110 transition'
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-5">
      <div className="min-w-0">
        <p className="font-cooper font-bold text-ink text-[18px] leading-tight">{l.invitoTitolo}</p>
        <p className="font-sans text-[14.5px] text-corpo mt-1">{l.invitoSub}</p>
      </div>
      {href ? <a href={href} className={btn}>{l.inserisci}</a> : <button type="button" onClick={onClick} className={btn}>{l.inserisci}</button>}
    </div>
  )
}
