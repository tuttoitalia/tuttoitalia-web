'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'

// Consenso cookie (nLPD/LPD svizzera + GDPR): Google Analytics e la pubblicità
// (AdSense/reti esterne che profilano) si caricano SOLO dopo "Accetta". Scelta
// salvata in localStorage['consenso'] = 'si' | 'no'. Gli ID sono env-gated:
// senza ID non carica nulla comunque.
const GA = process.env.NEXT_PUBLIC_GA_ID
const ADS = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

type Testi = {
  titolo: string; intro: string; leggeTitolo: string; legge: string
  revocaTitolo: string; revoca: string; privacy: string; accetta: string; rifiuta: string
}

const T: Record<Lang, Testi> = {
  it: {
    titolo: 'Rispettiamo la tua privacy',
    intro: 'Su tuttoItalia.ch usiamo due tipi di cookie: quelli di misurazione (per capire quali storie interessano di più) e quelli pubblicitari (per mostrarti inserzioni pertinenti e sostenere la redazione). I cookie tecnici necessari al funzionamento del sito ci sono sempre; misurazione e pubblicità si attivano solo se dici di sì.',
    leggeTitolo: 'Perché ti chiediamo il consenso',
    legge: 'La nuova Legge federale svizzera sulla protezione dei dati (nLPD, in vigore dal 1° settembre 2023) e, per chi ci legge dall’Unione Europea, il Regolamento europeo (GDPR) prevedono che i cookie non strettamente necessari possano essere installati solo con il tuo consenso libero e informato. Finché non scegli, non attiviamo né analisi né pubblicità profilata e i tuoi dati non vengono condivisi con terze parti a fini di marketing.',
    revocaTitolo: 'Puoi cambiare idea',
    revoca: 'Il consenso è facoltativo e revocabile in qualsiasi momento cancellando i cookie dal tuo browser. Rifiutare non limita in alcun modo la lettura degli articoli.',
    privacy: 'Leggi l’informativa completa sulla privacy',
    accetta: 'Accetta', rifiuta: 'Solo necessari',
  },
  de: {
    titolo: 'Wir respektieren deine Privatsphäre',
    intro: 'Auf tuttoItalia.ch verwenden wir zwei Arten von Cookies: Mess-Cookies (um zu verstehen, welche Geschichten am meisten interessieren) und Werbe-Cookies (um dir relevante Anzeigen zu zeigen und die Redaktion zu finanzieren). Technisch notwendige Cookies sind immer aktiv; Messung und Werbung nur, wenn du zustimmst.',
    leggeTitolo: 'Warum wir dich um Zustimmung bitten',
    legge: 'Das neue Schweizer Datenschutzgesetz (revDSG, in Kraft seit 1. September 2023) und – für Leserinnen und Leser aus der EU – die europäische Datenschutz-Grundverordnung (DSGVO) verlangen, dass nicht zwingend nötige Cookies nur mit deiner freien und informierten Einwilligung gesetzt werden. Bis du wählst, aktivieren wir weder Analyse noch profilierte Werbung, und deine Daten werden nicht zu Marketingzwecken an Dritte weitergegeben.',
    revocaTitolo: 'Du kannst es dir anders überlegen',
    revoca: 'Die Zustimmung ist freiwillig und jederzeit widerrufbar, indem du die Cookies in deinem Browser löschst. Eine Ablehnung schränkt das Lesen der Artikel in keiner Weise ein.',
    privacy: 'Vollständige Datenschutzerklärung lesen',
    accetta: 'Akzeptieren', rifiuta: 'Nur notwendige',
  },
  fr: {
    titolo: 'Nous respectons votre vie privée',
    intro: 'Sur tuttoItalia.ch, nous utilisons deux types de cookies: ceux de mesure (pour comprendre quelles histoires intéressent le plus) et ceux publicitaires (pour vous montrer des annonces pertinentes et soutenir la rédaction). Les cookies techniques nécessaires au fonctionnement du site sont toujours présents; la mesure et la publicité ne s’activent que si vous acceptez.',
    leggeTitolo: 'Pourquoi nous demandons votre consentement',
    legge: 'La nouvelle loi fédérale suisse sur la protection des données (nLPD, en vigueur depuis le 1er septembre 2023) et, pour nos lecteurs de l’Union européenne, le Règlement européen (RGPD) prévoient que les cookies non strictement nécessaires ne peuvent être installés qu’avec votre consentement libre et éclairé. Tant que vous ne choisissez pas, nous n’activons ni analyse ni publicité profilée et vos données ne sont pas partagées avec des tiers à des fins de marketing.',
    revocaTitolo: 'Vous pouvez changer d’avis',
    revoca: 'Le consentement est facultatif et révocable à tout moment en supprimant les cookies de votre navigateur. Le refus ne limite en rien la lecture des articles.',
    privacy: 'Lire la politique de confidentialité complète',
    accetta: 'Accepter', rifiuta: 'Seulement nécessaires',
  },
  en: {
    titolo: 'We respect your privacy',
    intro: 'On tuttoItalia.ch we use two kinds of cookies: measurement cookies (to understand which stories readers care about most) and advertising cookies (to show you relevant ads and support the newsroom). Technical cookies needed for the site to work are always on; measurement and advertising activate only if you say yes.',
    leggeTitolo: 'Why we ask for your consent',
    legge: 'Switzerland’s new Federal Act on Data Protection (revFADP, in force since 1 September 2023) and, for readers in the European Union, the General Data Protection Regulation (GDPR) require that cookies which are not strictly necessary may be set only with your free and informed consent. Until you choose, we activate neither analytics nor profiled advertising, and your data is not shared with third parties for marketing.',
    revocaTitolo: 'You can change your mind',
    revoca: 'Consent is optional and can be withdrawn at any time by clearing the cookies in your browser. Declining does not limit your reading of the articles in any way.',
    privacy: 'Read the full privacy policy',
    accetta: 'Accept', rifiuta: 'Necessary only',
  },
}

// URL informativa privacy per lingua (le pagine esistono: /privacy, /de/privacy, …)
const PRIVACY_URL: Record<Lang, string> = {
  it: '/privacy', de: '/de/privacy', fr: '/fr/privacy', en: '/en/privacy',
}

function caricaTracker() {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void }
  // GA puo' contenere piu' codici separati da virgola (sul vecchio Webflow ce n'erano due:
  // vanno tenuti entrambi, cosi' le statistiche continuano sulle stesse proprieta').
  const codiciGA = (GA || '').split(',').map(x => x.trim()).filter(Boolean)
  if (codiciGA.length && !document.getElementById('ga-src')) {
    const s = document.createElement('script'); s.id = 'ga-src'; s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${codiciGA[0]}`; document.head.appendChild(s)
    w.dataLayer = w.dataLayer || []
    w.gtag = function gtag() { w.dataLayer!.push(arguments) }
    w.gtag('js', new Date())
    for (const id of codiciGA) w.gtag('config', id)
  }
  if (ADS && !document.getElementById('ads-src')) {
    const s = document.createElement('script'); s.id = 'ads-src'; s.async = true
    s.crossOrigin = 'anonymous'
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}`
    document.head.appendChild(s)
  }
}

export default function CookieConsent() {
  const [show, setShow] = useState(false)
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = T[lang] || T.it

  useEffect(() => {
    let c = ''
    try { c = localStorage.getItem('consenso') || '' } catch { /* private mode */ }
    if (c === 'si') { caricaTracker(); return }
    if (c === 'no') return
    setShow(true)
  }, [])

  const scegli = (ok: boolean) => {
    try { localStorage.setItem('consenso', ok ? 'si' : 'no') } catch { /* private mode */ }
    if (ok) caricaTracker()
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
