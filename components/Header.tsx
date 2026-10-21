'use client'

import LinkCasa from './LinkCasa'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { NAV, UI, HOME_HREF, LETTERE, type Lang } from '@/lib/i18n'
import { usePageLang } from '@/lib/usePageLang'
import { urlInLingua } from '@/lib/urlLingua'
import ThemeToggle from './ThemeToggle'

// Voce «Lavoro» in testata (bacheca www.tuttoitalia.ch/lavoro). Etichetta qui e non da
// lib/lavoro: la testata è in ogni pagina e deve restare leggera.
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
const LAVORO: Record<Lang, string> = { it: 'Lavoro', de: 'Jobs', fr: 'Emploi', en: 'Jobs' }
// Bottoni dei servizi nel menu mobile: pieni e arrotondati, cosi' non si confondono con le rubriche.
const BTN_SERVIZIO = 'flex items-center justify-center text-center rounded-full bg-primary text-white font-cooper font-bold text-[14px] leading-tight px-3 py-3 hover:opacity-90'
const TIT_BLOCCO = 'font-sans text-[11px] font-bold uppercase tracking-[.12em] text-adlabel mb-1'
// Titoli dei blocchi del menu mobile: rubriche separate dagli altri bottoni (10.10.2026).
const TIT_RUBRICHE: Record<Lang, string> = { it: 'Rubriche', de: 'Rubriken', fr: 'Rubriques', en: 'Sections' }
const CHIUDI_MENU: Record<Lang, string> = { it: 'Chiudi il menu', de: 'Menü schliessen', fr: 'Fermer le menu', en: 'Close menu' }
const TIT_SERVIZI: Record<Lang, string> = { it: 'Per te', de: 'Für dich', fr: 'Pour toi', en: 'For you' }
import AccountMenu from './AccountMenu'
import { BASE_CONC } from '@/components/concorsi/lingua'

const LANGS: { code: Lang; label: string; href: string; flag: string }[] = [
  { code: 'it', label: 'Italiano', href: '/', flag: '/flags/it.png' },
  { code: 'en', label: 'English', href: '/en', flag: '/flags/en.svg' },
  { code: 'de', label: 'Deutsch', href: '/de', flag: '/flags/de.png' },
  { code: 'fr', label: 'Français', href: '/fr', flag: '/flags/fr.svg' },
]


// voce FOTO della testata (pagina /foto in 4 lingue)
const FOTO_VOCE: Record<Lang, string> = { it: 'Foto', de: 'Fotos', fr: 'Photos', en: 'Photos' }
const EVENTI_VOCE: Record<Lang, string> = { it: 'Eventi', de: 'Events', fr: 'Événements', en: 'Events' }

// icone dei servizi (16 px, seguono il colore del testo)
const ICO = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
const IcoFoto = () => <svg {...ICO}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
const IcoConcorsi = () => <svg {...ICO}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 3M16 6h3a3 3 0 0 1-3 3M12 13v4M8 20h8" /></svg>
const IcoEventi = () => <svg {...ICO}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
const IcoLettere = () => <svg {...ICO}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
const IcoLavoro = () => <svg {...ICO}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></svg>
export default function Header() {
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const langRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const lang = usePageLang()
  const isEventi = /^(\/(de|fr|en))?\/eventi(\/|$)/.test(pathname || '') // sottosito eventi: niente "Chiedi all'AI"

  // Sul sottosito eventi (eventi.tuttoitalia.ch) i link verso il sito
  // principale devono essere ANCORE VERE su www, non <Link>.
  // Con <Link href="/"> Next fa navigazione client-side e resta sul
  // sottodominio: il visitatore si ritrova la home di tuttoitalia.ch servita
  // da eventi.tuttoitalia.ch, con l'URL del sottodominio nella barra. Non
  // basta riscrivere l'HTML in fase di pacchetto: React rigenera l'href
  // all'idratazione e se lo riprende (stessa lezione del logo e di "Chiedi
  // all'AI"). Va deciso qui, nel componente.
  // (il link vero lo costruisce <LinkCasa>, in components/LinkCasa.tsx; vale per tutti i link al
  // sito principale: menu delle rubriche, ricerca, voci del menu mobile e footer)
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

  // Menu a tutto schermo: la pagina sotto non scorre, Esc lo chiude
  useEffect(() => {
    if (!open) return
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = prima; document.removeEventListener('keydown', esc) }
  }, [open])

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
          <LinkCasa href={HOME_HREF[lang]} esterno={isEventi} className="flex items-center select-none" aria-label="tuttoItalia.ch: home">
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
            {/* Accedi / Registrati membri del sito (stato condiviso coi commenti) */}
            <AccountMenu lang={lang} />

            {/* selettore lingua con bandierine: mostra la lingua corrente */}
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
                    // Stessa pagina nell'altra lingua, subito e senza ricaricare: porta con se' la ricerca,
                    // i filtri e la posizione (?q=..., #...), 21.10.2026
                    <LinkCasa key={l.code} href={urlInLingua(pathname || '/', l.code)} esterno={false}
                      onClick={ev => {
                        setLangOpen(false)
                        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return
                        ev.preventDefault()
                        router.push(urlInLingua(pathname || '/', l.code) + window.location.search + window.location.hash, { scroll: false })
                      }}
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
                porta alla pagina ricerca, dove a sinistra c'è "Chiedi a Tuttoitalia"
                e a destra la ricerca tra gli articoli. */}
            <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}ricerca`} aria-label={t.cerca}
              className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-ink hover:border-primary hover:text-primary transition-colors font-cooper font-semibold text-[13px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
              <span className="hidden sm:inline">{t.cerca}</span>
            </LinkCasa>

            {/* hamburger mobile */}
            <button onClick={() => setOpen(v => !v)} className="lg:hidden p-2 -mr-1 text-ink" aria-label={t.menu} aria-expanded={open}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Riga rubriche (desktop): PROVA stile Corriere Style (30.09.2026): voci maiuscole,
            grassetto e spaziate; la rubrica in cui si e' (e quella sotto il mouse) in un
            riquadro colorato. Stile in globals.css (.voce-menu). Per tornare a prima: togliere
            la classe voce-menu e rimettere "font-cooper font-medium text-[15px] leading-[30px]
            text-ink mr-[17px] hover:text-primary". */}
        <nav className={`menu-segmenti hidden lg:flex items-center flex-wrap transition-all duration-200 ${compact ? 'mb-1' : 'mb-2'}`}>
          <LinkCasa href={HOME_HREF[lang]} esterno={isEventi}
            className={`voce-menu ${pathname === HOME_HREF[lang] || pathname === HOME_HREF[lang].replace(/\/$/, '') ? 'voce-menu-attiva' : ''}`}>{t.home}</LinkCasa>
          {nav.map(r => {
            const href = r.href ?? `/rubrica/${r.slug}`
            const attiva = !!pathname && (pathname === href || pathname.startsWith(href.replace(/\/$/, '') + '/'))
            return (
              <LinkCasa esterno={isEventi} key={r.slug} href={href} className={`voce-menu whitespace-nowrap ${attiva ? 'voce-menu-attiva' : ''}`}>
                {r.label}
              </LinkCasa>
            )
          })}
        </nav>
        {/* Servizi in questo ordine (Foto, Concorsi, Lettere, Lavoro): una riga sotto il menu, allineata sotto HOME
            (prima stavano in alto a destra accanto ad Accedi, 19.10.2026). Sul telefono sono nel menu. */}
        <div className={`hidden sm:flex items-center gap-x-2 gap-y-2 flex-wrap mt-1 ${compact ? 'pb-1' : 'pb-2'}`}>
          {/* Foto: tutte le gallerie (www.tuttoitalia.ch/foto e /de /fr /en) */}
          <LinkCasa href={`${HOME_HREF[lang]}foto`} esterno={isEventi}
            className="voce-servizio servizio-foto">
            <IcoFoto />{FOTO_VOCE[lang]}
          </LinkCasa>
          {/* Eventi: il calendario (www.tuttoitalia.ch/eventi e /de /fr /en), dopo Foto (20.10.2026) */}
          <LinkCasa href={`${HOME_HREF[lang]}eventi`} esterno={isEventi}
            className="voce-servizio servizio-eventi">
            <IcoEventi />{EVENTI_VOCE[lang]}
          </LinkCasa>
          {/* Concorsi: dal 19.10.2026 in quattro lingue (/concorsi /wettbewerbe /concours /contests) */}
          <LinkCasa href={`/${BASE_CONC[lang]}`} esterno={isEventi}
            className="voce-servizio servizio-concorsi">
            <IcoConcorsi />{t.concorsi}
          </LinkCasa>
          <LinkCasa href={`/rubrica/${LETTERE[lang].slug}`} esterno={isEventi}
            className="voce-servizio servizio-lettere">
            <IcoLettere />{LETTERE[lang].voce}
          </LinkCasa>
          {LAVORO_PUBBLICO && <LinkCasa href={`${HOME_HREF[lang]}lavoro`} esterno={isEventi}
            className="voce-servizio servizio-lavoro">
            <IcoLavoro />{LAVORO[lang]}
          </LinkCasa>}
        </div>
      </div>

      {/* Menu mobile a tutto schermo (Cirano, 21.10.2026): copre anche il banner in alto,
          con una X grande e ben visibile per chiuderlo. */}
      {open && (
        <div role="dialog" aria-modal="true" aria-label={t.menu} className="lg:hidden fixed inset-0 z-[200] overflow-y-auto overscroll-contain bg-[rgb(var(--bg))]">
          <div className="sticky top-0 z-10 bg-[rgb(var(--bg))] border-b border-line">
            <div className="container-tt flex items-center justify-between gap-3 py-3">
              <LinkCasa href={HOME_HREF[lang]} esterno={isEventi} onClick={() => setOpen(false)} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.svg" alt="tuttoItalia.ch" className="h-9 w-auto block dark:hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-notte.png" alt="tuttoItalia.ch" className="h-9 w-auto hidden dark:block" />
              </LinkCasa>
              <button type="button" onClick={() => setOpen(false)} aria-label={CHIUDI_MENU[lang]} autoFocus
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-[rgb(var(--bg))] shadow-md active:scale-95 transition-transform">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
          {/* Tre blocchi ben distinti: rubriche (elenco a due colonne), servizi (bottoni pieni)
              e link istituzionali (piccoli, in fondo). Prima era un'unica griglia uguale per tutto. */}
          <nav className="container-tt pt-4 pb-5">
            <div className={TIT_BLOCCO}>{TIT_RUBRICHE[lang]}</div>
            <div className="grid grid-cols-2 gap-x-4">
              <LinkCasa href={HOME_HREF[lang]} esterno={isEventi} onClick={() => setOpen(false)} className="py-2.5 font-cooper font-medium text-[15px] text-ink border-b border-line">{t.home}</LinkCasa>
              {nav.map(r => (
                <LinkCasa esterno={isEventi} key={r.slug} href={r.href ?? `/rubrica/${r.slug}`} onClick={() => setOpen(false)}
                  className="py-2.5 font-cooper font-medium text-[15px] text-ink border-b border-line">
                  {r.label}
                </LinkCasa>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t-2 border-ink">
              <div className={`${TIT_BLOCCO} mb-3`}>{TIT_SERVIZI[lang]}</div>
              <div className="grid grid-cols-2 gap-2.5">
                {!isEventi && <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}chiedi/`} onClick={() => setOpen(false)} className={`${BTN_SERVIZIO} col-span-2`}>{t.chiedi}</LinkCasa>}
                {LAVORO_PUBBLICO && <LinkCasa href={`${HOME_HREF[lang]}lavoro`} esterno={isEventi} onClick={() => setOpen(false)} className={BTN_SERVIZIO}>{LAVORO[lang]}</LinkCasa>}
                <LinkCasa href={`/rubrica/${LETTERE[lang].slug}`} esterno={isEventi} onClick={() => setOpen(false)} className={BTN_SERVIZIO}>{LETTERE[lang].voce}</LinkCasa>
                <LinkCasa href={`${HOME_HREF[lang]}foto`} esterno={isEventi} onClick={() => setOpen(false)} className={BTN_SERVIZIO}>{FOTO_VOCE[lang]}</LinkCasa>
                <LinkCasa href={`${HOME_HREF[lang]}eventi`} esterno={isEventi} onClick={() => setOpen(false)} className={BTN_SERVIZIO}>{EVENTI_VOCE[lang]}</LinkCasa>
                <LinkCasa href={`/${BASE_CONC[lang]}`} esterno={isEventi} onClick={() => setOpen(false)} className={BTN_SERVIZIO}>{t.concorsi}</LinkCasa>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[13px] text-adlabel">
              <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}chi-siamo`} onClick={() => setOpen(false)} className="underline underline-offset-2 hover:text-ink">{t.chiSiamo}</LinkCasa>
              <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}pubblicita`} onClick={() => setOpen(false)} className="underline underline-offset-2 hover:text-ink">{t.pubblicita}</LinkCasa>
              <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}contatti`} onClick={() => setOpen(false)} className="underline underline-offset-2 hover:text-ink">{t.contatti}</LinkCasa>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
