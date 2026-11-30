'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import LinkCasa from './LinkCasa'
import { NAV, UI, HOME_HREF, HOME_LINK, LETTERE, type Lang } from '@/lib/i18n'
import { urlInLingua } from '@/lib/urlLingua'
import { leggiMembro, type Membro } from '@/lib/membro'
import { ACCESSO_MEMBRI } from '@/lib/flags'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import { BASE_CONC } from '@/components/concorsi/lingua'
import { personalizzaVoci, scorciatoieScelte } from '@/lib/impostazioni'
import { SERVIZI_BETA, ID_BETA, NOVITA_PROVA, BollinoBeta, hrefBeta } from '@/lib/servizi-beta'

// Menu del telefono a tutto schermo, disegno «premium» approvato da Cirano (22.10.2026):
// barra con logo e X, ricerca, scorciatoie a tessere colorate, rubriche a righe, account,
// lingua e tema, link di servizio. Misure fluide (clamp, dvh, safe area) per stare bene
// su tutti i telefoni, dai 320 px dei piu' piccoli ai tablet.
const TM: Record<Lang, {
  chiudi: string; ricerca: string; ricercaSotto: string; rubriche: string; accedi: string; accediSotto: string
  ciao: (n: string) => string; ilTuo: string; linguaAspetto: string; temaScuro: string; temaChiaro: string
  foto: string; eventi: string; lavoro: string; lavoraConNoi: string; privacy: string
}> = {
  it: { chiudi: 'Chiudi il menu', ricerca: 'Ricerca', ricercaSotto: 'articoli, eventi, persone', rubriche: 'Rubriche', accedi: 'Accedi o registrati', accediSotto: 'Salva articoli ed eventi, partecipa ai concorsi', ciao: n => `Ciao ${n}`, ilTuo: 'Il tuo account', linguaAspetto: 'Lingua e aspetto', temaScuro: 'Passa al tema scuro', temaChiaro: 'Passa al tema chiaro', foto: 'Foto', eventi: 'Eventi', lavoro: 'Lavoro', lavoraConNoi: 'Lavora con noi', privacy: 'Privacy' },
  de: { chiudi: 'Menü schliessen', ricerca: 'Suche', ricercaSotto: 'Artikel, Events, Personen', rubriche: 'Rubriken', accedi: 'Anmelden oder registrieren', accediSotto: 'Artikel und Events speichern, an Wettbewerben teilnehmen', ciao: n => `Hallo ${n}`, ilTuo: 'Dein Konto', linguaAspetto: 'Sprache und Darstellung', temaScuro: 'Dunkles Design', temaChiaro: 'Helles Design', foto: 'Fotos', eventi: 'Events', lavoro: 'Jobs', lavoraConNoi: 'Mitarbeiten', privacy: 'Datenschutz' },
  fr: { chiudi: 'Fermer le menu', ricerca: 'Recherche', ricercaSotto: 'articles, événements, personnes', rubriche: 'Rubriques', accedi: 'Se connecter ou s’inscrire', accediSotto: 'Enregistre articles et événements, participe aux concours', ciao: n => `Bonjour ${n}`, ilTuo: 'Ton compte', linguaAspetto: 'Langue et affichage', temaScuro: 'Thème sombre', temaChiaro: 'Thème clair', foto: 'Photos', eventi: 'Événements', lavoro: 'Emploi', lavoraConNoi: 'Travailler avec nous', privacy: 'Confidentialité' },
  en: { chiudi: 'Close menu', ricerca: 'Search', ricercaSotto: 'articles, events, people', rubriche: 'Sections', accedi: 'Sign in or register', accediSotto: 'Save articles and events, enter contests', ciao: n => `Hi ${n}`, ilTuo: 'Your account', linguaAspetto: 'Language and display', temaScuro: 'Dark theme', temaChiaro: 'Light theme', foto: 'Photos', eventi: 'Events', lavoro: 'Jobs', lavoraConNoi: 'Work with us', privacy: 'Privacy' },
}
const LINGUE: Lang[] = ['it', 'de', 'fr', 'en']

const I = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true }
const Freccia = () => <svg {...I} width="16" height="16" strokeWidth={2.2} className="shrink-0 text-meta"><path d="m9 6 6 6-6 6" /></svg>

export default function MenuMobile({ lang, pathname, isEventi, onClose }: { lang: Lang; pathname: string; isEventi: boolean; onClose: () => void }) {
  const t = UI[lang]
  const m = TM[lang]
  const nav = NAV[lang]
  const router = useRouter()
  const [membro, setMembro] = useState<Membro>(null)
  const [scuro, setScuro] = useState(false)
  const [betaAperta, setBetaAperta] = useState(false)

  useEffect(() => {
    setMembro(leggiMembro())
    setScuro(document.documentElement.getAttribute('data-theme') === 'dark')
  }, [])

  const cambiaTema = () => {
    const prossimo = scuro ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', prossimo)
    try { localStorage.setItem('tema', prossimo) } catch { /* modalita' privata */ }
    setScuro(!scuro)
  }
  const cambiaLingua = (l: Lang) => {
    onClose()
    if (l === lang) return
    router.push(urlInLingua(pathname || '/', l) + window.location.search + window.location.hash, { scroll: false })
  }
  const apriAccesso = () => {
    onClose()
    window.dispatchEvent(new CustomEvent('apri-accesso', { detail: 'login' }))
  }

  const casa = HOME_HREF[lang]
  const attiva = (href: string) => !!pathname && (pathname === href || pathname === href.replace(/\/$/, '') || pathname.startsWith(href.replace(/\/$/, '') + '/'))
  // nomi, ordine e voci nuove dalla Regia del sito (Menu e pagine), come nell'header
  const tessereBase = [
    { id: 'foto', href: `${casa}foto`, testo: m.foto, c: 'bg-[#fde8ec] text-[#b4122f] dark:bg-[#3a1820] dark:text-[#ff9aa8]', ico: <><rect x="3" y="6" width="18" height="14" rx="2.5" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l1.5-2.5h5L16 6" /></> },
    { id: 'eventi', href: `${casa}eventi`, testo: m.eventi, c: 'bg-[#fdeedc] text-[#a4560b] dark:bg-[#36261a] dark:text-[#f2b26b]', ico: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></> },
    { id: 'concorsi', href: `/${BASE_CONC[lang]}`, testo: t.concorsi, c: 'bg-[#e3f2e9] text-[#0a7343] dark:bg-[#16301f] dark:text-[#6fd6a4]', ico: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></> },
    { id: 'lettere', href: `/rubrica/${LETTERE[lang].slug}`, testo: LETTERE[lang].voce, c: 'bg-[#e8eaf8] text-[#3b3f8f] dark:bg-[#23253f] dark:text-[#aab0ff]', ico: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></> },
    ...(LAVORO_PUBBLICO ? [{ id: 'lavoro', href: `${casa}lavoro`, testo: m.lavoro, c: 'bg-[#efeae2] text-[#5b4a2e] dark:bg-[#2d2820] dark:text-[#e0c9a0]', ico: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></> }] : []),
  ]
  const tessere = personalizzaVoci(tessereBase, scorciatoieScelte(lang),
    v => ({ id: v.id, href: v.href, testo: v.label, c: 'bg-[#efeae2] text-[#3d3a33] dark:bg-[#2d2a26] dark:text-[#e6e0d6]', ico: <><path d="M9 6l6 6-6 6" /></> }))
  // Servizi Beta in una riga «Novità in prova» che si apre a fisarmonica (versione 1, Cirano 10.11.2026);
  // nomi e visibilita' dalla Regia come le tessere
  const beta = personalizzaVoci(SERVIZI_BETA.map(x => ({ id: x.id, href: hrefBeta(x, lang, casa), testo: x.nomi[lang], b: x })), scorciatoieScelte(lang),
    v => ({ id: v.id, href: v.href, testo: v.label, b: undefined as (typeof SERVIZI_BETA)[number] | undefined }), { nuoveDiSerie: true })
    .filter(x => ID_BETA.has(x.id) && !tessere.some(t2 => t2.id === x.id))
  const ETI = 'font-sans text-[11.5px] font-bold uppercase tracking-[.14em] text-meta mb-2'

  return (
    <div role="dialog" aria-modal="true" aria-label={t.menu}
      className="lg:hidden fixed inset-0 z-[200] h-[100dvh] overflow-y-auto overscroll-contain bg-[rgb(var(--bg))]">
      {/* barra fissa: logo e X, sotto la tacca dei telefoni (safe area) */}
      <div className="sticky top-0 z-10 border-b border-line bg-[rgb(var(--bg)/.94)] backdrop-blur pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3 px-4 py-3">
          {/* HOME_LINK senza barra finale: /de/ risponde 301 verso /de (30.11.2026); casa resta il prefisso dei link */}
          <LinkCasa href={HOME_LINK[lang]} esterno={isEventi} onClick={onClose} className="block min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="tuttoItalia.ch" className="h-[clamp(28px,8.5vw,36px)] w-auto block dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-notte.png" alt="tuttoItalia.ch" className="h-[clamp(28px,8.5vw,36px)] w-auto hidden dark:block" />
          </LinkCasa>
          <button type="button" onClick={onClose} aria-label={m.chiudi} autoFocus
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-ink text-[rgb(var(--bg))] shadow-[0_6px_16px_rgba(0,0,0,.2)] active:scale-95 transition-transform">
            <svg {...I} width="26" height="26" strokeWidth={2.6}><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <nav aria-label={t.menu} className="mx-auto grid max-w-[640px] gap-[clamp(16px,5vw,24px)] px-4 pt-[clamp(14px,4vw,20px)] pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
        {/* ricerca */}
        <LinkCasa esterno={isEventi} href={`${casa}ricerca`} onClick={onClose}
          className="flex min-h-[54px] items-center gap-2.5 rounded-2xl border-[1.5px] border-[#d9d5cc] dark:border-line bg-card px-4 py-2.5 font-sans">
          <svg {...I} width="22" height="22" strokeWidth={2.2} className="shrink-0 text-[#0a7343] dark:text-[rgb(var(--ev-verde))]"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <b className="text-[16px] font-bold text-ink">{m.ricerca}</b>
          <span className="ml-auto min-w-0 truncate text-[14px] text-meta">{m.ricercaSotto}</span>
        </LinkCasa>

        {/* scorciatoie: 4 (o 5) tessere quadrate; sui telefoni piu' stretti due per riga */}
        <div className={`grid gap-2 grid-cols-2 min-[340px]:grid-cols-4 ${tessere.length > 4 ? 'min-[420px]:grid-cols-5' : ''}`}>
          {tessere.map(x => (
            <LinkCasa key={x.href} href={x.href} esterno={isEventi} onClick={onClose}
              className={`flex aspect-square min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-center font-sans text-[clamp(12px,3.4vw,13.5px)] font-bold leading-tight ${x.c}`}>
              <svg {...I} width="24" height="24">{x.ico}</svg>
              <span className="max-w-full [overflow-wrap:anywhere]">{x.testo}</span>
            </LinkCasa>
          ))}
        </div>

        {beta.length > 0 && (
          <div className="-mt-[clamp(6px,2vw,12px)]">
            <button type="button" onClick={() => setBetaAperta(v => !v)} aria-expanded={betaAperta}
              className="flex w-full min-h-[50px] items-center gap-2.5 rounded-2xl bg-[#e8e8ea] dark:bg-[#2e3138] px-4 py-2.5 font-sans text-[15px] font-bold text-[#2b2d31] dark:text-ink">
              <span className="flex-1 flex items-center gap-2 text-left">{NOVITA_PROVA[lang]} <BollinoBeta /></span>
              <span className="rounded-full bg-[#4a4d55] dark:bg-[#c9ccd2] px-2 py-0.5 text-[12px] font-bold text-white dark:text-[#1d1f23]">{beta.length}</span>
              <svg {...I} width="18" height="18" strokeWidth={2.4} className={`transition-transform ${betaAperta ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {betaAperta && (
              <div className="mt-2 grid grid-cols-1 min-[360px]:grid-cols-2 gap-0.5 rounded-2xl border border-line bg-card p-1.5">
                {beta.map(x => (
                  <LinkCasa key={x.id} href={x.href} esterno={isEventi} onClick={onClose}
                    className="flex min-h-[48px] items-center gap-2.5 rounded-xl px-2.5 py-1.5 font-sans text-[14px] font-semibold leading-tight text-ink active:bg-black/[.05] dark:active:bg-white/[.08]">
                    <span className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] ${x.b?.c || 'bg-[#efeae2] text-[#3d3a33]'}`}>
                      <svg {...I} width="16" height="16">{x.b?.ico}</svg>
                    </span>
                    <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">{x.testo}</span>
                    <BollinoBeta />
                  </LinkCasa>
                ))}
              </div>
            )}
          </div>
        )}

        {/* rubriche */}
        <div>
          <p className={ETI}>{m.rubriche}</p>
          <div className="overflow-hidden rounded-[18px] border border-line bg-card">
            {[{ href: HOME_LINK[lang], label: t.home, slug: 'home' }, ...nav.map(r => ({ href: r.href ?? `/rubrica/${r.slug}`, label: r.label, slug: r.slug }))].map((r, i) => {
              const on = r.slug === 'home' ? (pathname === casa || pathname === casa.replace(/\/$/, '')) : attiva(r.href)
              return (
                <LinkCasa key={r.slug + i} href={r.href} esterno={isEventi} onClick={onClose} aria-current={on ? 'page' : undefined}
                  className={`flex min-h-[52px] items-center gap-3 border-b border-line px-4 py-2 font-sans text-[clamp(15.5px,4.4vw,17px)] font-bold tracking-[-.01em] text-ink last:border-b-0 ${on ? 'bg-[#0a7343]/[.08] dark:bg-white/[.06]' : ''}`}>
                  <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${on ? 'bg-[#0a7343] dark:bg-[rgb(var(--ev-verde))]' : 'bg-line'}`} />
                  <span className="min-w-0 flex-1">{r.label}</span>
                  <Freccia />
                </LinkCasa>
              )
            })}
          </div>
        </div>

        {/* account */}
        {ACCESSO_MEMBRI && (membro ? (
          <LinkCasa href={`${casa}account`} esterno={isEventi} onClick={onClose}
            className="flex items-center gap-3 rounded-[18px] bg-ink px-4 py-3.5 text-[rgb(var(--bg))]">
            <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-white/15 font-sans text-[17px] font-black">{(membro.nome || '?').trim().charAt(0).toUpperCase()}</span>
            <span className="min-w-0 flex-1"><b className="block truncate font-sans text-[16px]">{m.ciao((membro.nome || '').split(' ')[0])}</b><small className="block font-sans text-[13px] opacity-75">{m.ilTuo}</small></span>
            <svg {...I} width="18" height="18" strokeWidth={2.2} className="shrink-0 opacity-70"><path d="m9 6 6 6-6 6" /></svg>
          </LinkCasa>
        ) : (
          <button type="button" onClick={apriAccesso}
            className="flex w-full items-center gap-3 rounded-[18px] bg-ink px-4 py-3.5 text-left text-[rgb(var(--bg))]">
            <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-white/15">
              <svg {...I} width="20" height="20"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
            </span>
            <span className="min-w-0 flex-1"><b className="block font-sans text-[16px]">{m.accedi}</b><small className="block font-sans text-[13px] leading-snug opacity-75">{m.accediSotto}</small></span>
            <svg {...I} width="18" height="18" strokeWidth={2.2} className="shrink-0 opacity-70"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        ))}

        {/* lingua e tema */}
        <div>
          <p className={ETI}>{m.linguaAspetto}</p>
          <div className="flex items-center gap-2">
            <div role="group" aria-label={m.linguaAspetto} className="flex min-w-0 flex-1 rounded-full border border-line bg-card p-1">
              {LINGUE.map(l => (
                <button key={l} type="button" onClick={() => cambiaLingua(l)} aria-pressed={l === lang}
                  className={`h-[40px] min-w-0 flex-1 rounded-full font-sans text-[14px] font-bold ${l === lang ? 'bg-ink text-[rgb(var(--bg))]' : 'text-corpo'}`}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" onClick={cambiaTema} aria-label={scuro ? m.temaChiaro : m.temaScuro}
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink">
              {scuro
                ? <svg {...I} width="20" height="20"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
                : <svg {...I} width="20" height="20"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>}
            </button>
          </div>
        </div>

        {/* link di servizio */}
        <div className="flex flex-wrap gap-x-5 gap-y-2.5 font-sans text-[14px]">
          <LinkCasa esterno={isEventi} href={`${casa}chi-siamo`} onClick={onClose} className="text-meta hover:text-ink">{t.chiSiamo}</LinkCasa>
          <LinkCasa esterno={isEventi} href={`${casa}pubblicita`} onClick={onClose} className="text-meta hover:text-ink">{t.pubblicita}</LinkCasa>
          <LinkCasa esterno={isEventi} href={`${casa}contatti`} onClick={onClose} className="text-meta hover:text-ink">{t.contatti}</LinkCasa>
          <LinkCasa esterno={isEventi} href={`${casa}lavora-con-noi`} onClick={onClose} className="text-meta hover:text-ink">{m.lavoraConNoi}</LinkCasa>
          <LinkCasa esterno={isEventi} href={`${casa}privacy`} onClick={onClose} className="text-meta hover:text-ink">{m.privacy}</LinkCasa>
        </div>
      </nav>
    </div>
  )
}
