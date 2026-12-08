'use client'

import LinkCasa from './LinkCasa'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { NAV, UI, HOME_HREF, HOME_LINK, LETTERE, type Lang } from '@/lib/i18n'
import { usePageLang } from '@/lib/usePageLang'
import { urlInLingua } from '@/lib/urlLingua'
import ThemeToggle from './ThemeToggle'
import { SERVIZI_BETA, ID_BETA, NOVITA_PROVA, BollinoBeta, hrefBeta } from '@/lib/servizi-beta'

// Scorciatoie «Cerco/offro lavoro», «Mercatino» e «Immobiliare» (bacheche di community_annunci:
// /lavoro, /mercatino, /immobiliare). Etichette qui e non da lib/community-testi: la testata è in
// ogni pagina e deve restare leggera. Visibili da sole, anche con la bacheca Lavoro ancora fuori
// da Google e dalla sitemap (lib/lavoro-lancio.ts) (Cirano, 09.11.2026).
// Nomi dei servizi Beta in lib/servizi-beta.tsx (10.11.2026)
const BETA: Record<Lang, string> = { it: 'Beta', de: 'Beta', fr: 'Bêta', en: 'Beta' }
// Bottoni dei servizi nel menu mobile: pieni e arrotondati, cosi' non si confondono con le rubriche.
const BTN_SERVIZIO = 'flex items-center justify-center text-center rounded-full bg-primary text-white font-cooper font-bold text-[14px] leading-tight px-3 py-3 hover:opacity-90'
const TIT_BLOCCO = 'font-sans text-[11px] font-bold uppercase tracking-[.12em] text-adlabel mb-1'
// Titoli dei blocchi del menu mobile: rubriche separate dagli altri bottoni (10.10.2026).
const TIT_RUBRICHE: Record<Lang, string> = { it: 'Rubriche', de: 'Rubriken', fr: 'Rubriques', en: 'Sections' }
const CHIUDI_MENU: Record<Lang, string> = { it: 'Chiudi il menu', de: 'Menü schliessen', fr: 'Fermer le menu', en: 'Close menu' }
const TIT_SERVIZI: Record<Lang, string> = { it: 'Per te', de: 'Für dich', fr: 'Pour toi', en: 'For you' }
import AccountMenu from './AccountMenu'
import MembriOnline from './MembriOnline'
import MenuMobile from './MenuMobile'
import { BASE_CONC } from '@/components/concorsi/lingua'
import { personalizzaVoci, scorciatoieScelte } from '@/lib/impostazioni'
import type React from 'react'
import { dentroSchermo } from '@/lib/dentro-schermo'

const LANGS: { code: Lang; label: string; href: string; flag: string }[] = [
  { code: 'it', label: 'Italiano', href: '/', flag: '/flags/it.png' },
  { code: 'en', label: 'English', href: '/en', flag: '/flags/en.svg' },
  { code: 'de', label: 'Deutsch', href: '/de', flag: '/flags/de.png' },
  { code: 'fr', label: 'Français', href: '/fr', flag: '/flags/fr.svg' },
]


// voce FOTO della testata (pagina /foto in 4 lingue)
const FOTO_VOCE: Record<Lang, string> = { it: 'Foto', de: 'Fotos', fr: 'Photos', en: 'Photos' }
const ALTRO: Record<Lang, string> = { it: 'Altro', de: 'Mehr', fr: 'Plus', en: 'More' }
const EVENTI_VOCE: Record<Lang, string> = { it: 'Eventi', de: 'Events', fr: 'Événements', en: 'Events' }

// icone dei servizi (16 px, seguono il colore del testo)
const ICO = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
const IcoFoto = () => <svg {...ICO}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
const IcoConcorsi = () => <svg {...ICO}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 3M16 6h3a3 3 0 0 1-3 3M12 13v4M8 20h8" /></svg>
const IcoEventi = () => <svg {...ICO}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
const IcoLettere = () => <svg {...ICO}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
export default function Header() {
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  // Schermo largo ma basso (laptop Full HD: ~945 px utili nel browser, quindi soglia 1000): dopo lo scroll l'header diventa una pillola in vetro su una riga
  // sola (variante D, Cirano 04.11.2026, simulazione https://claude.ai/artifact/RHAkgCACE3yiS7kgHeoD6W)
  const [schermoBasso, setSchermoBasso] = useState(false)
  const [altroOpen, setAltroOpen] = useState(false)
  const altroRef = useRef<HTMLDivElement>(null)
  const [betaOpen, setBetaOpen] = useState(false)
  const betaRef = useRef<HTMLDivElement>(null)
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
    const onResize = () => setSchermoBasso(window.innerWidth >= 1200 && window.innerHeight < 1000)
    onScroll(); onResize(); misura()
    const ro = el ? new ResizeObserver(misura) : null
    ro?.observe(el as Element)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); ro?.disconnect() }
  }, [])

  const pillola = compact && schermoBasso
  // Con la pillola la linea rossa di lettura (ProgressBar) va in cima al browser, sopra il menu,
  // invece che sotto l'header (Cirano, 04.11.2026)
  useEffect(() => {
    const r = document.documentElement.style
    if (pillola) r.setProperty('--barra-top', '0px'); else r.removeProperty('--barra-top')
    return () => { r.removeProperty('--barra-top') }
  }, [pillola])
  // Tendina «Altro» della pillola: si chiude cliccando fuori, con Esc o quando la pillola sparisce
  useEffect(() => {
    if (!altroOpen) return
    if (!pillola) { setAltroOpen(false); return }
    const fuori = (e: PointerEvent) => {
      if (altroRef.current && !altroRef.current.contains(e.target as Node)) setAltroOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAltroOpen(false) }
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', fuori); document.removeEventListener('keydown', esc) }
  }, [altroOpen, pillola])

  // Scorciatoie: Foto, Eventi, Concorsi (in 4 lingue dal 19.10), Cerco/offro lavoro, Mercatino, Immobiliare
  // (09.11.2026), Lettere. Nomi, ordine e voci nuove si scelgono nella Regia del sito (Menu e pagine);
  // senza scelte restano queste. Una voce di serie che manca nelle scelte salvate entra dopo quella che
  // la precede qui. Lettere sta sempre in fondo, allineata a destra (Cirano, 09.11.2026).
  const scorciatoie = personalizzaVoci([
    { id: 'foto', href: `${HOME_HREF[lang]}foto`, testo: FOTO_VOCE[lang], ico: <IcoFoto /> },
    { id: 'eventi', href: `${HOME_HREF[lang]}eventi`, testo: EVENTI_VOCE[lang], ico: <IcoEventi /> },
    { id: 'concorsi', href: `/${BASE_CONC[lang]}`, testo: t.concorsi, ico: <IcoConcorsi /> },
    { id: 'lettere', href: `/rubrica/${LETTERE[lang].slug}`, testo: LETTERE[lang].voce, ico: <IcoLettere /> },
    ...SERVIZI_BETA.map(x => ({ id: x.id, href: hrefBeta(x, lang, HOME_HREF[lang]), testo: x.nomi[lang], ico: null as React.ReactNode, beta: true })),
  ], scorciatoieScelte(lang), v => ({ id: v.id, href: v.href, testo: v.label, ico: null as React.ReactNode, beta: false }), { nuoveDiSerie: true })
  const beta = (s: object) => 'beta' in s && s.beta ? <span className="etichetta-beta">{BETA[lang]}</span> : null
  const lettere = scorciatoie.find(s => s.id === 'lettere')
  // I servizi Beta stanno tutti in un bottone «Novità in prova» con la tendina (Cirano, 10.11.2026)
  const serviziBeta = scorciatoie.filter(s => ID_BETA.has(s.id))
  const serviziSinistra = scorciatoie.filter(s => s.id !== 'lettere' && !ID_BETA.has(s.id))
  const servizi = lettere ? [...serviziSinistra, lettere] : serviziSinistra
  const rubricaAttiva = (href: string) => !!pathname && (pathname === href || pathname.startsWith(href.replace(/\/$/, '') + '/'))

  // Tendina «Novità in prova»: si chiude cliccando fuori o con Esc
  useEffect(() => {
    if (!betaOpen) return
    const fuori = (e: PointerEvent) => { if (betaRef.current && !betaRef.current.contains(e.target as Node)) setBetaOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBetaOpen(false) }
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', fuori); document.removeEventListener('keydown', esc) }
  }, [betaOpen])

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
    <header ref={headerRef} className={`sticky top-0 z-50 transition-shadow duration-200 ${
      pillola ? 'bg-transparent pointer-events-none' : `bg-[rgb(var(--bg))] ${compact ? 'shadow-[0_2px_14px_rgba(0,0,0,0.09)]' : ''}`}`}>
      {/* Pillola in vetro (schermo largo e basso, dopo lo scroll): logo, rubriche, «Altro» con
          servizi, lingua e tema, poi ricerca e accesso. L'header normale resta nella pagina,
          nascosto: le briciole dell'articolo si agganciano li'. */}
      {pillola && (
        <div className="pointer-events-auto px-6 pt-2.5 pb-2">
          <div className="mx-auto max-w-[1400px] h-[50px] flex items-center gap-4 pl-[18px] pr-[7px] rounded-full bg-card/[.86] backdrop-blur-xl backdrop-saturate-150 border border-white/70 dark:border-white/10 shadow-[0_8px_28px_rgba(0,0,0,.18)]">
            <LinkCasa href={HOME_LINK[lang]} esterno={isEventi} className="flex-none flex items-center select-none" aria-label="tuttoItalia.ch: home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="tuttoItalia.ch" className="h-[23px] w-auto block dark:hidden" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-notte.png" alt="tuttoItalia.ch" className="h-[23px] w-auto hidden dark:block" />
            </LinkCasa>
            <nav className="flex-1 min-w-0 flex items-center justify-center gap-px font-cooper font-semibold text-[13.5px] whitespace-nowrap">
              {nav.map(r => {
                const href = r.href ?? `/rubrica/${r.slug}`
                return (
                  <LinkCasa esterno={isEventi} key={r.slug} href={href}
                    className={`h-8 px-2.5 rounded-full inline-flex items-center transition-colors ${rubricaAttiva(href) ? 'bg-ink text-[rgb(var(--bg))]' : 'text-ink hover:bg-black/5 dark:hover:bg-white/10'}`}>
                    {r.label}
                  </LinkCasa>
                )
              })}
              <div className="relative" ref={altroRef}>
                <button type="button" onClick={() => setAltroOpen(v => !v)} aria-expanded={altroOpen}
                  className={`h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-ink transition-colors ${altroOpen ? 'bg-black/5 dark:bg-white/10' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
                  {ALTRO[lang]}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden className={`transition-transform ${altroOpen ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
                </button>
                {altroOpen && (
                  <div ref={dentroSchermo} className="absolute right-0 top-full mt-3 z-[60] w-[300px] rounded-2xl bg-card border border-line shadow-[0_18px_40px_rgba(0,0,0,.2)] p-3.5 flex flex-col gap-3 whitespace-normal">
                    <div className="grid grid-cols-2 gap-2">
                      {servizi.filter(s => !ID_BETA.has(s.id)).map(s => (
                        <LinkCasa key={s.id} href={s.href} esterno={isEventi} onClick={() => setAltroOpen(false)} className={`voce-servizio servizio-${s.id}`}>
                          {s.ico}{s.testo}{beta(s)}
                        </LinkCasa>
                      ))}
                    </div>
                    {serviziBeta.length > 0 && (
                      <>
                        <div className="h-px bg-line" />
                        <div className="font-sans text-[11px] font-bold uppercase tracking-[.12em] text-meta flex items-center gap-1.5">{NOVITA_PROVA[lang]} <BollinoBeta /></div>
                        <div className="grid grid-cols-2 gap-0.5 -mx-1">
                          {serviziBeta.map(s => <VoceBeta key={s.id} id={s.id} href={s.href} testo={s.testo} esterno={isEventi} onClick={() => setAltroOpen(false)} />)}
                        </div>
                      </>
                    )}
                    <div className="h-px bg-line" />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {LANGS.map(l => (
                          <LinkCasa key={l.code} href={urlInLingua(pathname || '/', l.code)} esterno={false} aria-label={l.label} title={l.label}
                            onClick={ev => {
                              setAltroOpen(false)
                              if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return
                              ev.preventDefault()
                              router.push(urlInLingua(pathname || '/', l.code) + window.location.search + window.location.hash, { scroll: false })
                            }}
                            className={`w-9 h-9 rounded-full grid place-items-center border ${l.code === lang ? 'border-ink' : 'border-transparent hover:border-line'}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={l.flag} alt="" className="w-5 h-5 rounded-full object-cover" />
                          </LinkCasa>
                        ))}
                      </div>
                      <ThemeToggle />
                    </div>
                  </div>
                )}
              </div>
            </nav>
            <div className="flex-none flex items-center gap-1.5">
              <LinkCasa esterno={isEventi} href={`${HOME_HREF[lang]}ricerca`} aria-label={t.cerca}
                className="w-9 h-9 rounded-full grid place-items-center bg-black/5 dark:bg-white/10 text-ink hover:text-primary transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </LinkCasa>
              <AccountMenu lang={lang} />
            </div>
          </div>
        </div>
      )}
      <div className={`container-tt ${pillola ? 'hidden' : ''}`}>
        {/* Riga logo + controlli (come il sito storico). Si compatta allo scroll. */}
        <div className={`flex items-center sm:items-end justify-between gap-3 transition-all duration-200 ${compact ? 'pt-1.5 pb-1' : 'pt-3 pb-2'}`}>
          {/* home senza barra finale (HOME_LINK): sulle pagine eventi l'ancora e' assoluta e /de/ faceva un 301 (30.11.2026) */}
          <LinkCasa href={HOME_LINK[lang]} esterno={isEventi} className="flex items-center select-none -translate-y-[3px] sm:translate-y-0" aria-label="tuttoItalia.ch: home">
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

          <div className="flex items-center gap-2 sm:gap-3 sm:pb-1">
            {/* Accedi / Registrati membri del sito (stato condiviso coi commenti) */}
            <MembriOnline lang={lang} />
            <AccountMenu lang={lang} />

            {/* selettore lingua stile TikTok for Developers (Cirano, 08.12.2026): globo + sigla, si apre al passaggio del mouse */}
            <div className="relative" ref={langRef} onMouseEnter={() => setLangOpen(true)} onMouseLeave={() => setLangOpen(false)}>
              <button onClick={() => setLangOpen(v => !v)} className={`flex items-center gap-1.5 h-9 px-2.5 rounded-md text-ink font-semibold text-[15px] transition-colors hover:bg-ink/5 ${langOpen ? 'bg-ink/5' : ''}`} aria-label={cur.label} aria-expanded={langOpen}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.8 3.8 6 3.8 9.5s-1.2 6.7-3.8 9.5c-2.6-2.8-3.8-6-3.8-9.5S9.4 5.3 12 2.5z" /></svg>
                <span>{cur.code.toUpperCase()}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full pt-1 z-50">
                <div ref={dentroSchermo} className="w-[150px] bg-card rounded-lg shadow-[0_2px_12px_rgba(0,0,0,.12)] p-2">
                  {['it', 'de', 'fr', 'en'].map(c => LANGS.find(x => x.code === c)!).map(l => (
                    // Stessa pagina nell'altra lingua, subito e senza ricaricare: porta con se' la ricerca,
                    // i filtri e la posizione (?q=..., #...), 21.10.2026
                    <LinkCasa key={l.code} href={urlInLingua(pathname || '/', l.code)} esterno={false}
                      onClick={ev => {
                        setLangOpen(false)
                        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return
                        ev.preventDefault()
                        router.push(urlInLingua(pathname || '/', l.code) + window.location.search + window.location.hash, { scroll: false })
                      }}
                      className={`relative flex items-center h-9 pl-[34px] pr-3 rounded-md hover:bg-ink/5 text-[15px] text-ink ${l.code === lang ? 'font-bold' : 'font-medium'}`}>
                      {l.code === lang && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="absolute left-3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                      {l.label}
                    </LinkCasa>
                  ))}
                </div>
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
          <LinkCasa href={HOME_LINK[lang]} esterno={isEventi}
            className={`voce-menu ${pathname === HOME_HREF[lang] || pathname === HOME_HREF[lang].replace(/\/$/, '') ? 'voce-menu-attiva' : ''}`}>{t.home}</LinkCasa>
          {nav.map(r => {
            const href = r.href ?? `/rubrica/${r.slug}`
            const attiva = rubricaAttiva(href)
            return (
              <LinkCasa esterno={isEventi} key={r.slug} href={href} data-href={href} className={`voce-menu whitespace-nowrap ${attiva ? 'voce-menu-attiva' : ''}`}>
                {r.label}
              </LinkCasa>
            )
          })}
        </nav>
        {/* Servizi in questo ordine (Foto, Concorsi, Lettere, Lavoro): una riga sotto il menu, allineata sotto HOME
            (prima stavano in alto a destra accanto ad Accedi, 19.10.2026). Sul telefono sono nel menu. */}
        <div className={`hidden sm:flex items-center gap-x-2 gap-y-2 flex-wrap mt-1 ${compact ? 'pb-1' : 'pb-2'}`}>
          {/* Scorciatoie (lista servizi qui sopra, condivisa con la pillola) */}
          {serviziSinistra.map(s => (
            <LinkCasa key={s.id} href={s.href} esterno={isEventi} className={`voce-servizio servizio-${s.id}`}>
              {s.ico}{s.testo}{beta(s)}
            </LinkCasa>
          ))}
          {/* Lettere subito dopo Concorsi, prima di «Novità in prova» (Cirano, 10.11.2026; prima stava in fondo a destra) */}
          {lettere && (
            <LinkCasa href={lettere.href} esterno={isEventi} className="voce-servizio servizio-lettere">
              {lettere.ico}{lettere.testo}
            </LinkCasa>
          )}
          {/* Tutti i servizi Beta in un solo bottone con la tendina (versione A, Cirano 10.11.2026) */}
          {serviziBeta.length > 0 && (
            <div className="relative" ref={betaRef}>
              <button type="button" onClick={() => setBetaOpen(v => !v)} aria-expanded={betaOpen} aria-haspopup="true"
                className="voce-servizio servizio-novita">
                {NOVITA_PROVA[lang]}
                <BollinoBeta />
                <span className="conta-novita">{serviziBeta.length}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden className={`transition-transform ${betaOpen ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
              </button>
              {betaOpen && (
                <div ref={dentroSchermo} className="absolute left-0 top-full mt-2 z-[60] w-[min(480px,calc(100vw-32px))] rounded-2xl bg-card border border-line shadow-[0_18px_40px_rgba(0,0,0,.16)] p-2.5 grid grid-cols-2 gap-0.5">
                  {serviziBeta.map(s => <VoceBeta key={s.id} id={s.id} href={s.href} testo={s.testo} esterno={isEventi} onClick={() => setBetaOpen(false)} />)}
                </div>
              )}
            </div>
          )}
          {/* qui l'articolo mette «Home › Rubrica» (components/BricioleRubrica.tsx, 02.11.2026) */}
          <span id="briciole-rubrica" className="ml-auto" />
        </div>
      </div>

      {/* Menu del telefono a tutto schermo, disegno premium (components/MenuMobile.tsx, 22.10.2026) */}
      {open && <MenuMobile lang={lang} pathname={pathname || '/'} isEventi={isEventi} onClose={() => setOpen(false)} />}
    </header>
  )
}

// Voce della tendina «Novità in prova»: icona colorata in un quadratino e nome
function VoceBeta({ id, href, testo, esterno, onClick }: { id: string; href: string; testo: string; esterno: boolean; onClick: () => void }) {
  const b = SERVIZI_BETA.find(x => x.id === id)
  return (
    <LinkCasa href={href} esterno={esterno} onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 font-sans text-[14px] font-semibold text-ink hover:bg-black/[.04] dark:hover:bg-white/[.07] transition-colors">
      <span className={`w-[30px] h-[30px] shrink-0 rounded-[9px] grid place-items-center ${b?.c || 'bg-[#efeae2] text-[#3d3a33]'}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{b?.ico}</svg>
      </span>
      <span className="flex-1 min-w-0 leading-tight">{testo}</span>
      <BollinoBeta />
    </LinkCasa>
  )
}
