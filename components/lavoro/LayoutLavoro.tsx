'use client'
// Struttura comune delle due pagine Lavoro, «Offerte di lavoro» e «Cerco lavoro» (variante B della
// simulazione «Lavoro: varianti premium», scelta da Cirano il 30.10.2026): testata chiara a tutta
// larghezza con titolo, spunte, schede e ricerca, a destra il riquadro per chi pubblica; sotto una
// barra dei filtri che resta in alto mentre si scorre; elenco a righe e, sul computer, colonna destra
// con avvisi e settori. Niente piu' fascia nera centrale.
import type { ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import SchedeLavoro from '@/components/lavoro/SchedeLavoro'

export const TLL: Record<Lang, {
  cantone: string; settore: string; tuttiSettori: string; tutta: string; orario: string; filtri: string; azzera: string; cerca: string
  fasciaOfferte: { titolo: string; sotto: string; cta: string }; fasciaCerco: { titolo: string; sotto: string; cta: string }
  profili: (n: number) => string; scriviA: (nome: string) => string; scrivi: string; grado: string; lingue: string; settoreBreve: string
}> = {
  it: { cantone: 'Cantone', settore: 'Settore', tuttiSettori: 'Tutti i settori', tutta: 'Tutta la Svizzera', orario: 'Orario', filtri: 'Filtri', azzera: 'Togli i filtri', cerca: 'Cerca',
    fasciaOfferte: { titolo: 'Cerchi personale? Pubblica un’offerta gratis', sotto: 'Di solito online in giornata, sul sito, nella newsletter e sui social. I CV arrivano nella vostra email.', cta: 'Pubblica un’offerta' },
    fasciaCerco: { titolo: 'Cerchi lavoro? Pubblica il tuo profilo gratis', sotto: 'Le aziende ti scrivono su tuttoitalia.ch: email e telefono restano privati.', cta: 'Pubblica il profilo' },
    profili: n => (n === 1 ? '1 profilo' : `${n} profili`), scriviA: n => `Scrivi a ${n}`, scrivi: 'Scrivi', grado: 'Grado', lingue: 'Lingue', settoreBreve: 'Settore' },
  de: { cantone: 'Kanton', settore: 'Branche', tuttiSettori: 'Alle Branchen', tutta: 'Ganze Schweiz', orario: 'Pensum', filtri: 'Filter', azzera: 'Filter entfernen', cerca: 'Suchen',
    fasciaOfferte: { titolo: 'Suchen Sie Personal? Stelleninserat gratis aufgeben', sotto: 'Meist am selben Tag online, auf der Website, im Newsletter und in den sozialen Medien. Lebensläufe direkt per E-Mail.', cta: 'Inserat aufgeben' },
    fasciaCerco: { titolo: 'Suchen Sie eine Stelle? Profil gratis veröffentlichen', sotto: 'Firmen schreiben Ihnen über tuttoitalia.ch: E-Mail und Telefon bleiben privat.', cta: 'Profil veröffentlichen' },
    profili: n => (n === 1 ? '1 Profil' : `${n} Profile`), scriviA: n => `${n} schreiben`, scrivi: 'Schreiben', grado: 'Pensum', lingue: 'Sprachen', settoreBreve: 'Branche' },
  fr: { cantone: 'Canton', settore: 'Secteur', tuttiSettori: 'Tous les secteurs', tutta: 'Toute la Suisse', orario: 'Horaire', filtri: 'Filtres', azzera: 'Retirer les filtres', cerca: 'Rechercher',
    fasciaOfferte: { titolo: 'Vous cherchez du personnel ? Publiez une offre gratuitement', sotto: 'En ligne en général le jour même, sur le site, dans la newsletter et sur les réseaux sociaux. Les CV arrivent par e-mail.', cta: 'Publier une offre' },
    fasciaCerco: { titolo: 'Vous cherchez un emploi ? Publiez votre profil gratuitement', sotto: 'Les entreprises vous écrivent sur tuttoitalia.ch : e-mail et téléphone restent privés.', cta: 'Publier le profil' },
    profili: n => (n === 1 ? '1 profil' : `${n} profils`), scriviA: n => `Écrire à ${n}`, scrivi: 'Écrire', grado: 'Taux', lingue: 'Langues', settoreBreve: 'Secteur' },
  en: { cantone: 'Canton', settore: 'Sector', tuttiSettori: 'All sectors', tutta: 'All of Switzerland', orario: 'Hours', filtri: 'Filters', azzera: 'Clear filters', cerca: 'Search',
    fasciaOfferte: { titolo: 'Hiring? Post a job for free', sotto: 'Usually online the same day, on the site, in the newsletter and on social media. CVs straight to your email.', cta: 'Post a job' },
    fasciaCerco: { titolo: 'Looking for work? Publish your profile for free', sotto: 'Companies write to you on tuttoitalia.ch: your email and phone stay private.', cta: 'Publish your profile' },
    profili: n => (n === 1 ? '1 profile' : `${n} profiles`), scriviA: n => `Write to ${n}`, scrivi: 'Write', grado: 'Workload', lingue: 'Languages', settoreBreve: 'Sector' },
}

export const Spunta = ({ className = '' }: { className?: string }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden className={className}><path d="m5 12 5 5 9-10" /></svg>
)

// Fondo a tutta larghezza senza allargare la pagina: un'ombra piena di 100vmax ai lati, tagliata
// sopra e sotto da clip-path (con 100vw la pagina sbordava di qualche pixel e compariva la barra orizzontale).
const FONDO_TESTATA = 'shadow-[0_0_0_100vmax_rgb(var(--line)/0.35)] [clip-path:inset(0_-100vmax)]'
const FONDO_BARRA = 'shadow-[0_0_0_100vmax_rgb(var(--bg)),0_1px_0_100vmax_rgb(var(--line))] [clip-path:inset(0_-100vmax_-1px)]'

/** Testata chiara: occhiello, titolo, spunte, schede Offerte / Cerco lavoro, ricerca; a destra il riquadro per chi pubblica. */
export function TestataLavoro({ lang, attiva, occhiello, titolo, intro, garanzie, ricerca, riquadro }: {
  lang: Lang; attiva: 'offerte' | 'cerco'; occhiello: string; titolo: string; intro?: string; garanzie: string[]; ricerca: ReactNode; riquadro: ReactNode
}) {
  return (
    <section className={`mt-3.5 bg-line/35 ${FONDO_TESTATA}`}>
      <div className="py-7 md:py-10 flex flex-col lg:flex-row lg:items-center gap-7 lg:gap-10">
        <div className="min-w-0 flex-1 grid gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-cooper font-bold text-[12.5px] tracking-[.14em] uppercase text-primary">{occhiello}</p>
            <SchedeLavoro lang={lang} attiva={attiva} />
          </div>
          <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.05] tracking-[-0.03em] max-w-[760px]">{titolo}</h1>
          {intro && <p className="font-sans text-corpo text-[16px] leading-6 max-w-[680px]">{intro}</p>}
          {garanzie.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 font-cooper font-semibold text-[14px] text-corpo">
              {garanzie.map(g => <li key={g} className="inline-flex items-center gap-1.5"><Spunta className="text-green-700" />{g}</li>)}
            </ul>
          )}
          <div className="mt-1.5">{ricerca}</div>
        </div>
        <div className="lg:w-[340px] lg:flex-none">{riquadro}</div>
      </div>
    </section>
  )
}

/** Ricerca della testata: parola chiave, luogo (tendina) e bottone. */
export function RicercaLavoro({ valore, onCambia, segnaposto, onInvio, luogo, bottone }: {
  valore: string; onCambia: (v: string) => void; segnaposto: string; onInvio?: () => void
  luogo?: { etichetta: string; valore: string; onCambia: (v: string) => void; tutte: string; opzioni: [string, string][] }
  bottone: string
}) {
  const campo = 'flex items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 min-h-[54px] focus-within:border-ink'
  return (
    <form role="search" className="flex flex-col sm:flex-row gap-2.5"
      onSubmit={e => { e.preventDefault(); onInvio?.(); (document.activeElement as HTMLElement | null)?.blur() }}>
      <label className={`${campo} sm:flex-[3]`}>
        <span className="sr-only">{segnaposto}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="search" value={valore} onChange={e => onCambia(e.target.value)} placeholder={segnaposto} enterKeyHint="search"
          className="w-full min-w-0 bg-transparent py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none" />
      </label>
      {luogo && (
        <label className={`${campo} sm:flex-[2]`}>
          <span className="sr-only">{luogo.etichetta}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>
          <select value={luogo.valore} onChange={e => luogo.onCambia(e.target.value)}
            className="w-full min-w-0 cursor-pointer bg-transparent py-3 font-sans text-[16px] text-ink focus:outline-none">
            <option value="">{luogo.tutte}</option>
            {luogo.opzioni.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      )}
      <button type="submit" className="min-h-[54px] rounded-xl bg-ink px-7 font-cooper font-bold text-[16px] text-page hover:bg-primary transition-colors">{bottone}</button>
    </form>
  )
}

/** Riquadro bianco a destra della testata: titolo, punti con la spunta, bottone rosso. */
export function RiquadroPubblica({ titolo, punti, cta, href, onClick }: { titolo: string; punti: string[]; cta: string; href?: string; onClick?: () => void }) {
  const btn = 'block w-full text-center rounded-xl bg-primary px-5 py-3.5 font-cooper font-bold text-[15.5px] text-white hover:brightness-110 transition'
  return (
    <aside className="rounded-[18px] border border-line bg-card p-6 shadow-[0_10px_30px_rgba(20,20,20,.06)]">
      <p className="font-cooper font-bold text-ink text-[20px] leading-tight">{titolo}</p>
      <ul className="mt-3.5 mb-5 grid gap-2 font-sans text-[14.5px] leading-5 text-corpo">
        {punti.map(p => <li key={p} className="flex gap-2"><Spunta className="mt-[3px] flex-none text-green-700" />{p}</li>)}
      </ul>
      {href ? <a href={href} className={btn}>{cta}</a> : <button type="button" onClick={onClick} className={btn}>{cta}</button>}
    </aside>
  )
}

/** Barra dei filtri sotto la testata: resta in alto mentre si scorre l'elenco. */
export function BarraFiltri({ children, destra }: { children: ReactNode; destra?: ReactNode }) {
  return (
    <div className={`sticky top-[var(--hdr-h,64px)] z-20 bg-page ${FONDO_BARRA}`}>
      <div className="py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {children}
        {destra && <div className="ml-auto pl-3 flex flex-none items-center gap-3">{destra}</div>}
      </div>
    </div>
  )
}

/** Tendina a pillola della barra dei filtri; scura quando e' scelto un valore. */
export function FiltroPillola({ etichetta, valore, onCambia, opzioni, tutte }: { etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][]; tutte: string }) {
  const on = !!valore
  return (
    <label className="relative flex-none">
      <span className="sr-only">{etichetta}</span>
      <select value={valore} onChange={e => onCambia(e.target.value)}
        className={`appearance-none cursor-pointer rounded-[10px] border pl-3.5 pr-9 py-2.5 font-cooper font-semibold text-[14px] leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${on ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
        <option value="">{etichetta}: {tutte}</option>
        {opzioni.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <svg aria-hidden viewBox="0 0 24 24" className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${on ? 'text-page' : 'text-meta'}`} fill="none" stroke="currentColor" strokeWidth="2.6"><path d="m6 9 6 6 6-6" /></svg>
    </label>
  )
}

/** Elenco a sinistra, colonna stretta a destra (sul telefono la colonna va sotto l'elenco). */
export function ColonneLavoro({ destra, children }: { destra: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_344px] lg:gap-9 lg:items-start">
      <div className="min-w-0">{children}</div>
      <aside className="mt-8 lg:mt-0 lg:sticky lg:top-[calc(var(--hdr-h,64px)+76px)] grid gap-4 min-w-0">{destra}</aside>
    </div>
  )
}

/** Settori come elenco di link-bottoni nella colonna destra. */
export function SettoriColonna({ etichetta, valore, onCambia, opzioni, tutti }: { etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][]; tutti: string }) {
  const voci: [string, string][] = [['', tutti], ...opzioni]
  return (
    <div className="rounded-[18px] border border-line bg-card p-5" role="group" aria-label={etichetta}>
      <p className="font-cooper font-bold text-ink text-[17px] mb-2">{etichetta}</p>
      <div className="grid">
        {voci.map(([v, l]) => (
          <button key={v || 'tutti'} type="button" onClick={() => onCambia(v)} aria-pressed={valore === v}
            className={`text-left rounded-lg px-2 py-2 -mx-2 font-sans text-[14.5px] transition-colors ${valore === v ? 'bg-line/60 font-semibold text-ink' : 'text-corpo hover:bg-line/40 hover:text-ink'}`}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}
