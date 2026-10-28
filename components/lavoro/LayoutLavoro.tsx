'use client'
// Struttura comune delle due pagine Lavoro, «Offerte di lavoro» e «Cerco lavoro» (variante B della
// simulazione «Cerco lavoro, varianti», scelta da Cirano il 28.10.2026): testata con le schede,
// fascia scura con l'invito a pubblicare, filtri in colonna a sinistra, schede su due colonne.
// Sul telefono i filtri stanno sopra l'elenco, compatti, e le schede vanno in una colonna.
import type { ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import SchedeLavoro from '@/components/lavoro/SchedeLavoro'

export const TLL: Record<Lang, {
  cantone: string; settore: string; tuttiSettori: string; tutta: string; orario: string; filtri: string; azzera: string
  fasciaOfferte: { titolo: string; sotto: string; cta: string }; fasciaCerco: { titolo: string; sotto: string; cta: string }
  profili: (n: number) => string; scriviA: (nome: string) => string; scrivi: string; grado: string; lingue: string; settoreBreve: string
}> = {
  it: { cantone: 'Cantone', settore: 'Settore', tuttiSettori: 'Tutti i settori', tutta: 'Tutta la Svizzera', orario: 'Orario', filtri: 'Filtri', azzera: 'Togli i filtri',
    fasciaOfferte: { titolo: 'Cerchi personale? Pubblica un’offerta gratis', sotto: 'Di solito online in giornata, sul sito, nella newsletter e sui social. I CV arrivano nella vostra email.', cta: 'Pubblica un’offerta' },
    fasciaCerco: { titolo: 'Cerchi lavoro? Pubblica il tuo profilo gratis', sotto: 'Le aziende ti scrivono su tuttoitalia.ch: email e telefono restano privati.', cta: 'Pubblica il profilo' },
    profili: n => (n === 1 ? '1 profilo' : `${n} profili`), scriviA: n => `Scrivi a ${n}`, scrivi: 'Scrivi', grado: 'Grado', lingue: 'Lingue', settoreBreve: 'Settore' },
  de: { cantone: 'Kanton', settore: 'Branche', tuttiSettori: 'Alle Branchen', tutta: 'Ganze Schweiz', orario: 'Pensum', filtri: 'Filter', azzera: 'Filter entfernen',
    fasciaOfferte: { titolo: 'Suchen Sie Personal? Stelleninserat gratis aufgeben', sotto: 'Meist am selben Tag online, auf der Website, im Newsletter und in den sozialen Medien. Lebensläufe direkt per E-Mail.', cta: 'Inserat aufgeben' },
    fasciaCerco: { titolo: 'Suchen Sie eine Stelle? Profil gratis veröffentlichen', sotto: 'Firmen schreiben Ihnen über tuttoitalia.ch: E-Mail und Telefon bleiben privat.', cta: 'Profil veröffentlichen' },
    profili: n => (n === 1 ? '1 Profil' : `${n} Profile`), scriviA: n => `${n} schreiben`, scrivi: 'Schreiben', grado: 'Pensum', lingue: 'Sprachen', settoreBreve: 'Branche' },
  fr: { cantone: 'Canton', settore: 'Secteur', tuttiSettori: 'Tous les secteurs', tutta: 'Toute la Suisse', orario: 'Horaire', filtri: 'Filtres', azzera: 'Retirer les filtres',
    fasciaOfferte: { titolo: 'Vous cherchez du personnel ? Publiez une offre gratuitement', sotto: 'En ligne en général le jour même, sur le site, dans la newsletter et sur les réseaux sociaux. Les CV arrivent par e-mail.', cta: 'Publier une offre' },
    fasciaCerco: { titolo: 'Vous cherchez un emploi ? Publiez votre profil gratuitement', sotto: 'Les entreprises vous écrivent sur tuttoitalia.ch : e-mail et téléphone restent privés.', cta: 'Publier le profil' },
    profili: n => (n === 1 ? '1 profil' : `${n} profils`), scriviA: n => `Écrire à ${n}`, scrivi: 'Écrire', grado: 'Taux', lingue: 'Langues', settoreBreve: 'Secteur' },
  en: { cantone: 'Canton', settore: 'Sector', tuttiSettori: 'All sectors', tutta: 'All of Switzerland', orario: 'Hours', filtri: 'Filters', azzera: 'Clear filters',
    fasciaOfferte: { titolo: 'Hiring? Post a job for free', sotto: 'Usually online the same day, on the site, in the newsletter and on social media. CVs straight to your email.', cta: 'Post a job' },
    fasciaCerco: { titolo: 'Looking for work? Publish your profile for free', sotto: 'Companies write to you on tuttoitalia.ch: your email and phone stay private.', cta: 'Publish your profile' },
    profili: n => (n === 1 ? '1 profile' : `${n} profiles`), scriviA: n => `Write to ${n}`, scrivi: 'Write', grado: 'Workload', lingue: 'Languages', settoreBreve: 'Sector' },
}

export const Spunta = ({ className = '' }: { className?: string }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden className={className}><path d="m5 12 5 5 9-10" /></svg>
)

/** Testata: filetto rosso, titolo, introduzione, spunte verdi, schede Offerte / Cerco lavoro. */
export function TestataLavoro({ lang, attiva, titolo, intro, garanzie }: { lang: Lang; attiva: 'offerte' | 'cerco'; titolo: string; intro: string; garanzie: string[] }) {
  return (
    <header className="mt-3.5 mb-6 pb-3.5 border-b-[1.5px] border-black flex flex-col sm:flex-row sm:items-end sm:justify-between gap-x-6 gap-y-4">
      <div className="grid gap-2.5 min-w-0">
        <h1 className="relative pt-3 font-cooper font-bold text-ink text-[32px] sm:text-[40px] leading-none tracking-[-0.025em] before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">{titolo}</h1>
        <p className="font-sans text-corpo text-[16px] leading-6 max-w-[640px]">{intro}</p>
        {garanzie.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-cooper font-semibold text-[13px] text-corpo">
            {garanzie.map(g => <li key={g} className="inline-flex items-center gap-1.5"><Spunta className="text-green-700" />{g}</li>)}
          </ul>
        )}
      </div>
      <SchedeLavoro lang={lang} attiva={attiva} />
    </header>
  )
}

/** Fascia scura con l'invito a pubblicare. */
export function FasciaLavoro({ titolo, sotto, cta, href, onClick }: { titolo: string; sotto: string; cta: string; href?: string; onClick?: () => void }) {
  const btn = 'flex-none inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3.5 font-cooper font-bold text-[15.5px] text-white hover:brightness-110 transition'
  return (
    <section className="relative overflow-hidden mb-7 rounded-[20px] bg-[#141414] text-white px-5 py-5 sm:px-7 sm:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(200,16,46,.45),transparent_70%)]" />
      <div className="relative min-w-0">
        <p className="font-cooper font-bold text-[20px] sm:text-[24px] leading-tight tracking-[-0.01em]">{titolo}</p>
        <p className="font-sans text-[14.5px] sm:text-[15px] leading-6 text-white/80 mt-1.5 max-w-[720px]">{sotto}</p>
      </div>
      {href ? <a href={href} className={`relative ${btn}`}>{cta}</a> : <button type="button" onClick={onClick} className={`relative ${btn}`}>{cta}</button>}
    </section>
  )
}

/** Colonna dei filtri a sinistra (computer) e contenuto a destra. */
export function ColonneLavoro({ filtri, children }: { filtri: ReactNode; children: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-9 lg:items-start">
      <aside className="mb-6 lg:mb-0 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)] grid grid-cols-[minmax(0,1fr)] gap-5 min-w-0 [&>*]:min-w-0">{filtri}</aside>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export const etichettaFiltro = 'font-cooper font-bold text-[11.5px] tracking-[.12em] uppercase text-corpo'

/** Ricerca libera. */
export function CampoRicerca({ valore, onCambia, segnaposto, onInvio }: { valore: string; onCambia: (v: string) => void; segnaposto: string; onInvio?: () => void }) {
  return (
    <form onSubmit={e => { e.preventDefault(); onInvio?.(); (document.activeElement as HTMLElement | null)?.blur() }}>
      <label className="flex items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 focus-within:border-ink">
        <span className="sr-only">{segnaposto}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="w-[17px] h-[17px] shrink-0 text-meta" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="search" value={valore} onChange={e => onCambia(e.target.value)} placeholder={segnaposto} enterKeyHint="search"
          className="w-full min-w-0 bg-transparent py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none" />
      </label>
    </form>
  )
}

/** Tendina (cantone o zona). */
export function SceltaFiltro({ etichetta, valore, onCambia, opzioni, tutte }: { etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][]; tutte: string }) {
  return (
    <label className="grid gap-2">
      <span className={etichettaFiltro}>{etichetta}</span>
      <select value={valore} onChange={e => onCambia(e.target.value)}
        className="w-full cursor-pointer rounded-xl border border-line bg-card px-3.5 py-3 font-cooper font-semibold text-[16px] text-ink focus:outline-none focus:border-ink">
        <option value="">{tutte}</option>
        {opzioni.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
}

/** Settori: elenco a scelta singola sul computer, pillole che scorrono sul telefono. */
export function SettoriFiltro({ etichetta, valore, onCambia, opzioni, tutti }: { etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][]; tutti: string }) {
  const voci: [string, string][] = [['', tutti], ...opzioni]
  return (
    <div className="grid gap-2" role="group" aria-label={etichetta}>
      <span className={etichettaFiltro}>{etichetta}</span>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 lg:grid lg:gap-0.5">
        {voci.map(([v, l]) => {
          const on = valore === v
          return (
            <button key={v || 'tutti'} type="button" onClick={() => onCambia(v)} aria-pressed={on}
              className={`shrink-0 lg:w-full flex items-center gap-2.5 rounded-full lg:rounded-lg border lg:border-0 px-3.5 lg:px-2 py-2 lg:py-1.5 text-left font-sans text-[14.5px] transition-colors ${on ? 'bg-ink text-page border-ink lg:bg-line/60 lg:text-ink lg:font-semibold' : 'bg-card border-line text-ink hover:border-ink lg:bg-transparent lg:hover:bg-line/40'}`}>
              <span aria-hidden className={`hidden lg:grid h-[18px] w-[18px] flex-none place-items-center rounded-full border-[1.5px] ${on ? 'border-[#0a7343] bg-[#0a7343] text-white' : 'border-line'}`}>
                {on && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m5 12 5 5 9-10" /></svg>}
              </span>
              {l}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Pillole (orario, disponibilita'). */
export function PilloleFiltro({ etichetta, valore, onCambia, opzioni }: { etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: [string, string][] }) {
  return (
    <div className="grid gap-2" role="group" aria-label={etichetta}>
      <span className={etichettaFiltro}>{etichetta}</span>
      <div className="flex flex-wrap gap-1.5">
        {opzioni.map(([v, l]) => (
          <button key={v} type="button" onClick={() => onCambia(valore === v ? '' : v)} aria-pressed={valore === v}
            className={`rounded-full border px-3.5 py-2 font-cooper font-semibold text-[14px] leading-none transition-colors ${valore === v ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>{l}</button>
        ))}
      </div>
    </div>
  )
}
