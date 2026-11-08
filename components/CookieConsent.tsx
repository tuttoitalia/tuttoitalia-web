'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'

// Statistiche e consenso (30.09.2026, scelta di Cirano: «voglio contare tutti gli utenti»):
// - Google Analytics parte per TUTTI i visitatori, come faceva il vecchio Webflow
//   (nLPD svizzera: statistiche per interesse legittimo, dichiarate nell'informativa).
// - La PUBBLICITA' personalizzata (cookie pubblicitari, remarketing, AdSense) parte solo
//   dopo "Accetta": Google Consent Mode con ad_storage/ad_user_data/ad_personalization
//   negati di default. Scelta salvata in localStorage['consenso'] = 'si' | 'no'.
// Gli ID sono env-gated: senza ID non carica nulla.
const GA = process.env.NEXT_PUBLIC_GA_ID
const ADS = process.env.NEXT_PUBLIC_ADSENSE_CLIENT
// Microsoft Clarity (mappe dei clic e registrazioni anonime, 08.11.2026): parte SOLO dopo «Accetta».
// L'ID del progetto e' pubblico (finisce nel sorgente di ogni pagina), progetto «tuttoitalia.ch» su clarity.microsoft.com.
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID || 'zaf2dfuwn0'

type Testi = {
  titolo: string; intro: string; leggeTitolo: string; legge: string
  revocaTitolo: string; revoca: string; privacy: string; accetta: string; rifiuta: string
}

const T: Record<Lang, Testi> = {
  it: {
    titolo: 'Rispettiamo la tua privacy',
    intro: 'Su tuttoItalia.ch misuriamo in forma statistica quante persone leggono il sito e quali storie interessano di più: ci serve per migliorare il giornale e per presentarlo agli inserzionisti. I cookie pubblicitari, che servono a mostrarti inserzioni pertinenti e a sostenere la redazione, si attivano solo se dici di sì.',
    leggeTitolo: 'Cosa succede se accetti o no',
    legge: 'Le statistiche di visita sono aggregate, con indirizzo IP abbreviato, e non servono a profilarti: la Legge federale svizzera sulla protezione dei dati (nLPD) le consente per interesse legittimo. La pubblicità personalizzata e le mappe anonime dei clic (Microsoft Clarity) partono invece solo con il tuo consenso: con «Solo necessari» non attiviamo cookie pubblicitari e non condividiamo i tuoi dati con terze parti a fini di marketing.',
    revocaTitolo: 'Puoi cambiare idea',
    revoca: 'Il consenso è facoltativo e revocabile in qualsiasi momento cancellando i cookie dal tuo browser. Puoi anche opporti alle statistiche con le impostazioni del browser. Rifiutare non limita in alcun modo la lettura degli articoli.',
    privacy: 'Leggi l’informativa completa sulla privacy',
    accetta: 'Accetta', rifiuta: 'Solo necessari',
  },
  de: {
    titolo: 'Wir respektieren deine Privatsphäre',
    intro: 'Auf tuttoItalia.ch messen wir statistisch, wie viele Menschen die Seite lesen und welche Geschichten am meisten interessieren: So verbessern wir das Magazin und können es Werbekunden vorstellen. Werbe-Cookies, die dir passende Anzeigen zeigen und die Redaktion finanzieren, werden nur aktiviert, wenn du zustimmst.',
    leggeTitolo: 'Was passiert, wenn du zustimmst oder nicht',
    legge: 'Die Besuchsstatistik ist zusammengefasst, mit gekürzter IP-Adresse, und dient nicht dazu, ein Profil von dir zu erstellen: Das Schweizer Datenschutzgesetz (revDSG) erlaubt sie aus berechtigtem Interesse. Personalisierte Werbung und anonyme Klick-Heatmaps (Microsoft Clarity) starten dagegen nur mit deiner Zustimmung: Mit «Nur notwendige» aktivieren wir keine Werbe-Cookies und geben deine Daten nicht zu Marketingzwecken an Dritte weiter.',
    revocaTitolo: 'Du kannst es dir anders überlegen',
    revoca: 'Die Zustimmung ist freiwillig und jederzeit widerrufbar, indem du die Cookies in deinem Browser löschst. Der Statistik kannst du über die Browser-Einstellungen widersprechen. Eine Ablehnung schränkt das Lesen der Artikel in keiner Weise ein.',
    privacy: 'Vollständige Datenschutzerklärung lesen',
    accetta: 'Akzeptieren', rifiuta: 'Nur notwendige',
  },
  fr: {
    titolo: 'Nous respectons votre vie privée',
    intro: 'Sur tuttoItalia.ch, nous mesurons de façon statistique combien de personnes lisent le site et quelles histoires intéressent le plus: cela nous aide à améliorer le journal et à le présenter aux annonceurs. Les cookies publicitaires, qui servent à vous montrer des annonces pertinentes et à soutenir la rédaction, ne s’activent que si vous acceptez.',
    leggeTitolo: 'Ce qui se passe si vous acceptez ou non',
    legge: 'Les statistiques de visite sont agrégées, avec une adresse IP raccourcie, et ne servent pas à vous profiler: la loi fédérale suisse sur la protection des données (nLPD) les permet au titre de l’intérêt légitime. La publicité personnalisée et les cartes anonymes des clics (Microsoft Clarity), elles, ne démarrent qu’avec votre consentement: avec «Seulement nécessaires», nous n’activons aucun cookie publicitaire et ne partageons pas vos données avec des tiers à des fins de marketing.',
    revocaTitolo: 'Vous pouvez changer d’avis',
    revoca: 'Le consentement est facultatif et révocable à tout moment en supprimant les cookies de votre navigateur. Vous pouvez aussi vous opposer aux statistiques via les réglages du navigateur. Le refus ne limite en rien la lecture des articles.',
    privacy: 'Lire la politique de confidentialité complète',
    accetta: 'Accepter', rifiuta: 'Seulement nécessaires',
  },
  en: {
    titolo: 'We respect your privacy',
    intro: 'On tuttoItalia.ch we measure, in statistical form, how many people read the site and which stories interest them most: it helps us improve the magazine and present it to advertisers. Advertising cookies, which show you relevant ads and support the newsroom, are activated only if you say yes.',
    leggeTitolo: 'What happens if you accept or not',
    legge: 'Visit statistics are aggregated, with a shortened IP address, and are not used to profile you: Switzerland’s Federal Act on Data Protection (revFADP) allows them on the basis of legitimate interest. Personalised advertising and anonymous click heatmaps (Microsoft Clarity), on the other hand, start only with your consent: with «Necessary only» we activate no advertising cookies and do not share your data with third parties for marketing.',
    revocaTitolo: 'You can change your mind',
    revoca: 'Consent is optional and can be withdrawn at any time by clearing the cookies in your browser. You can also object to statistics through your browser settings. Declining does not limit your reading of the articles in any way.',
    privacy: 'Read the full privacy policy',
    accetta: 'Accept', rifiuta: 'Necessary only',
  },
}

// URL informativa privacy per lingua (le pagine esistono: /privacy, /de/privacy, …)
const PRIVACY_URL: Record<Lang, string> = {
  it: '/privacy', de: '/de/privacy', fr: '/fr/privacy', en: '/en/privacy',
}

type Gtag = (...a: unknown[]) => void
function gtagDi(): Gtag {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: Gtag }
  w.dataLayer = w.dataLayer || []
  if (!w.gtag) w.gtag = function gtag() { w.dataLayer!.push(arguments) }
  return w.gtag
}

// Statistiche per TUTTI (a ogni pagina, una volta sola). La pubblicita' personalizzata
// resta negata finche' non c'e' "Accetta" (Consent Mode di Google).
function avviaStatistiche(pubblicitaOk: boolean) {
  const codiciGA = (GA || '').split(',').map(x => x.trim()).filter(Boolean)
  if (!codiciGA.length || (window as unknown as { __gaAvviato?: boolean }).__gaAvviato) return
  ;(window as unknown as { __gaAvviato?: boolean }).__gaAvviato = true
  const gtag = gtagDi()
  const pub = pubblicitaOk ? 'granted' : 'denied'
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: pub, ad_user_data: pub, ad_personalization: pub })
  gtag('js', new Date())
  // Lo script di Google (~350 KB) arriva DOPO che la pagina e' completa e il telefono e'
  // libero: bloccava il thread principale per ~0,5 s proprio mentre si disegnava la pagina.
  // I comandi gtag restano in coda in dataLayer, quindi la visita viene contata lo stesso.
  const carica = () => {
    if (document.getElementById('ga-src')) return
    const s = document.createElement('script'); s.id = 'ga-src'; s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${codiciGA[0]}`; document.head.appendChild(s)
  }
  const dopoIlCarico = () => {
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    if (ric) ric(carica, { timeout: 4000 }); else setTimeout(carica, 2000)
  }
  if (document.readyState === 'complete') dopoIlCarico(); else window.addEventListener('load', dopoIlCarico, { once: true })
  // piu' codici separati da virgola: sul vecchio Webflow erano due, si tengono entrambi
  for (const id of codiciGA) gtag('config', id)
  misuraClicInterni(gtag)
}

// Clic sui link interni (06.11.2026): evento «clic_interno» con link_url e link_text (dimensioni di
// serie di GA4) e zona = data-zona del contenitore più vicino, altrimenti testata/menu/piede/colonna/pagina.
// Il gestionale li mostra in /admin/statistiche. I link esterni li conta già Google (outbound).
function misuraClicInterni(gtag: Gtag) {
  document.addEventListener('click', ev => {
    const a = (ev.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a || a.origin !== location.origin) return
    const zonaEl = a.closest('[data-zona]') as HTMLElement | null
    const primaPagina = /^\/((de|fr|en)\/?)?$/.test(location.pathname)
    const zona = zonaEl?.dataset.zona
      || (a.closest('header') ? 'testata' : a.closest('nav') ? 'menu' : a.closest('footer') ? 'piede' : a.closest('aside') ? 'colonna' : primaPagina ? 'prima-pagina' : 'pagina')
    const testo = (a.getAttribute('aria-label') || a.textContent || (a.querySelector('img') as HTMLImageElement | null)?.alt || '').replace(/\s+/g, ' ').trim().slice(0, 100)
    gtag('event', 'clic_interno', { link_url: a.pathname, link_text: testo, zona })
  }, { capture: true, passive: true })
}

// Dopo "Accetta": pubblicita' personalizzata + AdSense.
function attivaPubblicita() {
  if (GA) gtagDi()('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })
  if (ADS && !document.getElementById('ads-src')) {
    const s = document.createElement('script'); s.id = 'ads-src'; s.async = true
    s.crossOrigin = 'anonymous'
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}`
    document.head.appendChild(s)
  }
  attivaClarity()
}

// Clarity con il consenso dato (consentv2): dove si clicca, fin dove si scorre, registrazioni anonime.
function attivaClarity() {
  if (!CLARITY || document.getElementById('clarity-src')) return
  const w = window as unknown as { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } }
  if (!w.clarity) { const f = ((...a: unknown[]) => { (f.q = f.q || []).push(a) }) as ((...a: unknown[]) => void) & { q?: unknown[] }; w.clarity = f }
  const s = document.createElement('script'); s.id = 'clarity-src'; s.async = true
  s.src = `https://www.clarity.ms/tag/${CLARITY}`
  document.head.appendChild(s)
  w.clarity('consentv2', { ad_Storage: 'granted', analytics_Storage: 'granted' })
}

export default function CookieConsent() {
  const [show, setShow] = useState(false)
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = T[lang] || T.it

  useEffect(() => {
    let c = ''
    try { c = localStorage.getItem('consenso') || '' } catch { /* private mode */ }
    avviaStatistiche(c === 'si') // statistiche per tutti i visitatori
    if (c === 'si') { attivaPubblicita(); return }
    if (c === 'no') return
    setShow(true)
  }, [])

  const scegli = (ok: boolean) => {
    try { localStorage.setItem('consenso', ok ? 'si' : 'no') } catch { /* private mode */ }
    if (ok) attivaPubblicita()
    setShow(false)
  }

  // Sulla pagina dell'informativa privacy la finestra NON copre il testo: il link
  // «Leggi l'informativa completa» deve portare a una pagina leggibile. La finestra
  // torna sulla prima altra pagina (senza scelta non parte nessuna misurazione).
  const suPrivacy = /\/privacy\/?$/.test(pathname || '')
  if (!show || suPrivacy) return null
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={t.titolo}>
      {/* backdrop scuro: mette a fuoco la scelta senza cancellare la lettura */}
      <div className="absolute inset-0 bg-black/45" />
      {/* pannello a fondo schermo: il testo scorre, i bottoni restano SEMPRE
          visibili in basso (footer fisso), così su mobile "Accetta" si vede
          subito senza scroll. */}
      <div className="relative w-full bg-card border-t border-line rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.25)] max-h-[88vh] flex flex-col">
        {/* testo: prende lo spazio che resta e scorre se non entra */}
        <div className="min-h-0 overflow-y-auto">
          <div className="container-tt pt-7 pb-4 sm:pt-10">
            <div className="max-w-[820px] mx-auto">
              <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[34px] leading-tight">{t.titolo}</h2>
              <p className="font-sans text-[15px] sm:text-[16px] leading-tight text-corpo mt-3">{t.intro}</p>

              <div className="grid sm:grid-cols-2 gap-x-10 gap-y-4 mt-5">
                <div>
                  <div className="uppercase-cat !no-underline text-primary">{t.leggeTitolo}</div>
                  <p className="font-sans text-[14px] sm:text-[15px] leading-tight text-corpo mt-2">{t.legge}</p>
                </div>
                <div>
                  <div className="uppercase-cat !no-underline text-primary">{t.revocaTitolo}</div>
                  <p className="font-sans text-[14px] sm:text-[15px] leading-tight text-corpo mt-2">{t.revoca}</p>
                </div>
              </div>

              <a href={PRIVACY_URL[lang]} className="inline-block mt-5 font-cooper font-semibold text-[14px] text-ink underline underline-offset-2 hover:text-primary">
                {t.privacy}
              </a>
            </div>
          </div>
        </div>

        {/* footer fisso coi bottoni: non scorre, sempre a video */}
        <div className="shrink-0 border-t border-line bg-card">
          <div className="container-tt py-4">
            <div className="max-w-[820px] mx-auto flex flex-col sm:flex-row gap-3">
              <button onClick={() => scegli(true)}
                className="rounded-full bg-primary text-white px-8 py-3 font-cooper font-semibold text-[16px] hover:opacity-90 transition-opacity">
                {t.accetta}
              </button>
              <button onClick={() => scegli(false)}
                className="rounded-full border border-line px-8 py-3 font-cooper font-semibold text-[16px] text-ink hover:border-ink transition-colors">
                {t.rifiuta}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
