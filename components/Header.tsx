'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { NAV, UI, HOME_HREF, LETTERE, type Lang } from '@/lib/i18n'
import { usePageLang } from '@/lib/usePageLang'
import { urlInLingua } from '@/lib/urlLingua'
import ThemeToggle from './ThemeToggle'

// Voce «Lavoro» in testata (bacheca www.tuttoitalia.ch/lavoro). Etichetta qui e non da
// lib/lavoro: la testata è in ogni pagina e deve restare leggera.
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
const LAVORO: Record<Lang, string> = { it: 'Lavoro', de: 'Jobs', fr: 'Emploi', en: 'Jobs' }
import AccountMenu from './AccountMenu'

const LANGS: { code: Lang; label: string; href: string; flag: string }[] = [
  { code: 'it', label: 'Italiano', href: '/', flag: '/flags/it.png' },
  { code: 'en', label: 'English', href: '/en', flag: '/flags/en.svg' },
  { code: 'de', label: 'Deutsch', href: '/de', flag: '/flags/de.png' },
  { code: 'fr', label: 'Français', href: '/fr', flag: '/flags/fr.svg' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const langRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const lang = usePageLang()
  const isEventi = (pathname || '').startsWith('/eventi') // sottosito eventi: niente "Chiedi all'AI"

  // Sul sottosito eventi (eventi.tuttoitalia.ch) i link verso il sito
  // principale devono essere ANCORE VERE su www, non <Link>.
  // Con <Link href="/"> Next fa navigazione client-side e resta sul
  // sottodominio: il visitatore si ritrova la home di tuttoitalia.ch servita
  // da eventi.tuttoitalia.ch, con l'URL del sottodominio nella barra. Non
  // basta riscrivere l'HTML in fase di pacchetto: React rigenera l'href
  // all'idratazione e se lo riprende (stessa lezione del logo e di "Chiedi
  // all'AI"). Va deciso qui, nel componente.
  // (il link vero lo costruisce <LinkCasa>, in fondo al file)
  const t = UI[lang]
  const nav = NAV[lang]
  const cur = LANGS.find(l => l.code === lang) || LANGS[0]

  // Header sticky che RESTA SEMPRE FISSO in alto e si compatta allo scroll (logo
  // e spaziature si riducono), come conisvizzera.ch. Pubblica --hdr-h così gli
  // elementi sticky della home si fermano sotto l'header. Isteresi (10/2 px) per
  // evitare che l'header rimbalzi tra grande e piccolo.
  useEffect(() => {
    const el = headerRef.current
    const misura = () => {
      if (el) document.documentElement.style.setProperty('--hdr-h', `${el.offsetHeight}px`)
    }
    const onScroll = () => setCompact(c => (c ? window.scrollY > 2 : window.scrollY > 10))
    onScroll(); misura()
    const ro = el ? new ResizeObserver(misura) : null
    ro?.observe(el as Element)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); ro?.disconnect() }
  }, [])

  // Chiudi la tendina delle lingue cliccando fuori o con Esc (oltre che
  // scegliendo una lingua o ricliccando il pulsante): senza questo, una volta
  // aperta restava aperta.
  useEffect(() => {
    if (!langOpen) return
    const fuori = (e: PointerEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setLangOpen(false) }
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', fuori); document.removeEventListener('keydown', esc) }
  }, [langOpen])

  return (
    <header ref={headerRef} className={`sticky top-0 z-50 bg-[rgb(var(--bg))] transition-shadow duration-200 ${compact ? 'shadow-[0_2px_14px_rgba(0,0,0,0.09)]' : ''}`}>
      <div className="container-tt">
        {/* Riga logo + controlli (come il sito storico). Si compatta allo scroll. */}
        <div className={`flex items-end justify-between gap-3 transition-all duration-200 ${compact ? 'pt-1.5 pb-1' : 'pt-3 pb-2'}`}>
          <LinkCasa href={HOME_HREF[lang]} esterno={isEventi} className="flex items-center select-none" aria-label="tuttoItalia.ch — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {/* Sul sottosito eventi il logo e' piccolo come sul calendario di
                riferimento: li' la testata e' una barra sottile e si vedono
                subito gli eventi. Sul sito principale resta la misura storica. */}
            {/* Logo: verde/rosso trasparente di giorno; di notte lo stesso
                marchio in due grigi su trasparente ("tuttoItalia" grigio scuro,
                ".ch" grigio chiaro), niente plate bianco. */}
            <img src="/logo.svg" alt="tuttoItalia.ch"
              className={`w-auto transition-[height] duration-200 block dark:hidden ${
                isEventi ? (compact ? 'h-7 sm:h-8' : 'h-9 sm:h-10') : (compact ? 'h-8 sm:h-[34px]' : 'h-9 sm:h-[45px]')
              }`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-notte.png" alt="tuttoItalia.ch"
              className={`w-auto transition-[height] duration-200 hidden dark:block ${
                isEventi ? (compact ? 'h-7 sm:h-8' : 'h-9 sm:h-10') : (compact ? 'h-8 sm:h-[34px]' : 'h-9 sm:h-[45px]')
              }`} />
          </LinkCasa>

          <div className="flex items-center gap-2 sm:gap-3 pb-1">
            {LAVORO_PUBBLICO && <LinkCasa href={`${HOME_HREF[lang]}lavoro`} esterno={isEventi}
              className="hidden sm:inline font-cooper font-bold text-[12px] tracking-[.1em] uppercase underline text-ink hover:text-primary mr-1">
              {LAVORO[lang]}
            </LinkCasa>}
            {/* Lettere dei lettori: in testata, prima di Concorsi */}
            <LinkCasa href={`/rubrica/${LETTERE[lang].slug}`} esterno={isEventi}
              className="hidden sm:inline font-cooper font-bold text-[12px] tracking-[.1em] uppercase underline text-ink hover:text-primary mr-1">
              {LETTERE[lang].voce}
            </LinkCasa>
            <a href="https://concorsi.tuttoitalia.ch/contest" target="_blank" rel="noopener noreferrer"
              className="hidden sm:inline font-cooper font-bold text-[12px] tracking-[.1em] uppercase underline text-ink hover:text-primary mr-1">
              {t.concorsi}
            </a>

            {/* Accedi / Registrati membri del sito (stato condiviso coi commenti) */}
            <AccountMenu lang={lang} />

            {/* selettore lingua con bandierine — mostra la lingua corrente */}
            <div className="relative" ref={langRef}>
              <button onClick={() => setLangOpen(v => !v)} className="flex items-center gap-1.5 p-2 -m-1" aria-label={cur.label} aria-expanded={langOpen}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cur.flag} alt="" className="w-5 h-5 rounded-full object-cover" />
                <span className="hidden sm:inline font-cooper text-[14px] text-ink">{cur.label}</span>
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" /></svg>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-2 z-50 bg-card border border-line shadow-lg py-1 min-w-[150px]">
                  {LANGS.map(l => (
                    <LinkCasa key={l.code} href={urlInLingua(pathname || '/', l.code)} esterno={isEventi} onClick={() => setLangOpen(false)}
                      className={`flex items-center gap-2 px-4 py-2 hover:bg-gray-50 font-cooper text-[14px] ${l.code === lang ? 'text-primary font-semibold' : 'text-ink'}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.flag} alt="" className="w-5 h-5 rounded-full object-cover" />
                      {l.label}
                    </LinkCasa>
                  ))}
                </div>
              )}
            </div>

            {/* toggle giorno/notte (sole/luna) */}
            <ThemeToggle />

            {/* Ricerca: un solo bottone (lente + "Cerca", bordo arrotondato) che
                porta alla pagina ricerca — dove a sinistra c'è "Chiedi a Tuttoitalia"
                e a destra la ricerca tra gli articoli. */}
            <Link href={`${HOME_HREF[lang]}ricerca`} aria-label={t.cerca}
              className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-ink hover:border-primary hover:text-primary transition-colors font-cooper font-semibold text-[13px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
              <span className="hidden sm:inline">{t.cerca}</span>
            </Link>

            {/* hamburger mobile */}
            <button onClick={() => setOpen(v => !v)} className="lg:hidden p-2 -mr-1 text-ink" aria-label={t.menu} aria-expanded={open}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Riga rubriche (desktop) — PROVA stile Corriere Style (30.09.2026): voci maiuscole,
            grassetto e spaziate; la rubrica in cui si e' (e quella sotto il mouse) in un
            riquadro colorato. Stile in globals.css (.voce-menu). Per tornare a prima: togliere
            la classe voce-menu e rimettere "font-cooper font-medium text-[15px] leading-[30px]
            text-ink mr-[17px] hover:text-primary". */}
        <nav className={`hidden lg:flex items-center flex-wrap transition-all duration-200 ${compact ? 'pb-0.5' : 'pb-1.5'}`}>
          <LinkCasa href={HOME_HREF[lang]} esterno={isEventi}
            className="voce-menu">{t.home}</LinkCasa>
          {nav.map(r => {
            const href = r.href ?? `/rubrica/${r.slug}`
            const attiva = !!pathname && (pathname === href || pathname.startsWith(href.replace(/\/$/, '') + '/'))
            return (
              <Link key={r.slug} href={href} className={`voce-menu whitespace-nowrap ${attiva ? 'voce-menu-attiva' : ''}`}>
                {r.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Menu mobile */}
      {open && (
        <div className="lg:hidden border-t border-line bg-[rgb(var(--bg))]">
          <nav className="container-tt py-3 grid grid-cols-2 gap-x-4">
            <LinkCasa href={HOME_HREF[lang]} esterno={isEventi} onClick={() => setOpen(false)} className="py-2.5 font-cooper font-medium text-[15px] text-ink border-b border-line">{t.home}</LinkCasa>
            {nav.map(r => (
              <Link key={r.slug} href={r.href ?? `/rubrica/${r.slug}`} onClick={() => setOpen(false)}
                className="py-2.5 font-cooper font-medium text-[15px] text-ink border-b border-line">
                {r.label}
              </Link>
            ))}
            {!isEventi && <Link href={`${HOME_HREF[lang]}chiedi/`} onClick={() => setOpen(false)} className="py-2.5 font-cooper font-bold text-[15px] text-primary border-b border-line">{t.chiedi}</Link>}
            {LAVORO_PUBBLICO && <LinkCasa href={`${HOME_HREF[lang]}lavoro`} esterno={isEventi} onClick={() => setOpen(false)} className="py-2.5 font-cooper font-bold text-[15px] text-primary border-b border-line">{LAVORO[lang]}</LinkCasa>}
            <LinkCasa href={`/rubrica/${LETTERE[lang].slug}`} esterno={isEventi} onClick={() => setOpen(false)} className="py-2.5 font-cooper font-bold text-[15px] text-primary border-b border-line">{LETTERE[lang].voce}</LinkCasa>
            <a href="https://concorsi.tuttoitalia.ch/contest" className="py-2.5 font-cooper font-bold text-[15px] text-primary border-b border-line">{t.concorsi}</a>
            <Link href="/chi-siamo" onClick={() => setOpen(false)} className="py-2.5 font-cooper text-[15px] text-ink border-b border-line">{t.chiSiamo}</Link>
            <Link href="/pubblicita" onClick={() => setOpen(false)} className="py-2.5 font-cooper text-[15px] text-ink border-b border-line">{t.pubblicita}</Link>
            <Link href="/contatti" onClick={() => setOpen(false)} className="py-2.5 font-cooper text-[15px] text-ink border-b border-line">{t.contatti}</Link>
          </nav>
        </div>
      )}
    </header>
  )
}

// <Link> dentro il sito, <a> verso www quando siamo sul sottosito eventi:
// un'ancora normale fa uscire davvero dal sottodominio, il <Link> no.
function LinkCasa({
  href, esterno, children, ...resto
}: { href: string; esterno: boolean; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (esterno) return <a href={`https://www.tuttoitalia.ch${href}`} {...resto}>{children}</a>
  return <Link href={href} {...resto}>{children}</Link>
}
