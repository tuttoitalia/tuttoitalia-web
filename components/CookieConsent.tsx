'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'

// Consenso cookie (LPD/GDPR): Google Analytics e la pubblicità (AdSense/reti
// esterne che profilano) si caricano SOLO dopo "Accetta". Scelta salvata in
// localStorage['consenso'] = 'si' | 'no'. Gli ID sono env-gated: senza ID non
// carica nulla comunque.
const GA = process.env.NEXT_PUBLIC_GA_ID
const ADS = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

const T: Record<Lang, { testo: string; accetta: string; rifiuta: string }> = {
  it: { testo: 'Usiamo cookie di misurazione e pubblicità per capire cosa interessa ai lettori. Si attivano solo con il tuo consenso.', accetta: 'Accetta', rifiuta: 'Rifiuta' },
  de: { testo: 'Wir verwenden Mess- und Werbe-Cookies, um zu verstehen, was Leserinnen und Leser interessiert. Nur mit deiner Zustimmung.', accetta: 'Akzeptieren', rifiuta: 'Ablehnen' },
  fr: { testo: 'Nous utilisons des cookies de mesure et de publicité pour comprendre ce qui intéresse les lecteurs. Uniquement avec votre consentement.', accetta: 'Accepter', rifiuta: 'Refuser' },
  en: { testo: 'We use measurement and advertising cookies to understand what interests readers. They activate only with your consent.', accetta: 'Accept', rifiuta: 'Decline' },
}

function caricaTracker() {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void }
  if (GA && !document.getElementById('ga-src')) {
    const s = document.createElement('script'); s.id = 'ga-src'; s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`; document.head.appendChild(s)
    w.dataLayer = w.dataLayer || []
    w.gtag = function gtag() { w.dataLayer!.push(arguments) }
    w.gtag('js', new Date()); w.gtag('config', GA)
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
  const t = T[langFromPath(pathname || '/')] || T.it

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

  if (!show) return null
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[80] bg-card border-t border-line shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
      <div className="container-tt py-3 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
        <p className="font-sans text-[14px] leading-[19px] text-corpo max-w-2xl">{t.testo}</p>
        <div className="flex gap-2 flex-none">
          <button onClick={() => scegli(false)}
            className="rounded-full border border-line px-4 py-1.5 font-cooper font-semibold text-[14px] text-ink hover:border-ink transition-colors">
            {t.rifiuta}
          </button>
          <button onClick={() => scegli(true)}
            className="rounded-full bg-primary text-white px-5 py-1.5 font-cooper font-semibold text-[14px] hover:opacity-90 transition-opacity">
            {t.accetta}
          </button>
        </div>
      </div>
    </div>
  )
}
