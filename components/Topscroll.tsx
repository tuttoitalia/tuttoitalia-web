'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { stessoArgomento } from '@/lib/banner-link'
import { luogoBanner, paginaBanner } from '@/lib/banner-luogo'
import { posizioneBanner } from '@/lib/residenza'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import { senzaPubblicita } from '@/lib/pagante'

// Banner a SCHERMO INTERO "topscroll" (come Luzerner Zeitung): all'apertura riempie tutta
// la finestra, sopra la testata; scorrendo verso il basso si schiarisce fino a sparire e
// lascia il posto al sito. Si chiude anche con la X o col bottone "Continua".
// - È dentro il flusso della pagina (un blocco alto quanto lo schermo con dentro uno strato
//   sticky): così la grafica è cliccabile e lo scorrimento resta naturale su desktop e mobile.
// - Esce SOLO se c'è una campagna assegnata allo spazio "topscroll" (editor campagna o Mappa
//   banner). Senza campagna non esce nulla: niente segnaposto, è un formato troppo invadente.
// - Una volta per sessione del lettore (ricordo di 8 ore in localStorage): non lo rivede a
//   ogni pagina.
// - Desktop e mobile: si sceglie la grafica adatta allo schermo (orizzontale per desktop,
//   verticale per mobile) misurando le proporzioni delle creatività restituite dall'ad-server.

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LABEL: Record<string, string> = { it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising' }
const CONTINUA: Record<string, string> = { it: 'Continua su tuttoItalia.ch', de: 'Weiter zu tuttoItalia.ch', fr: 'Continuer sur tuttoItalia.ch', en: 'Continue to tuttoItalia.ch' }
const CHIUDI: Record<string, string> = { it: 'Chiudi', de: 'Schliessen', fr: 'Fermer', en: 'Close' }

// Ricordo: mostrato al massimo una volta ogni 8 ore per lettore.
const LS_VISTO = 'topscroll-visto'
const DURATA = 8 * 3600_000

type Banner = { id: string; tipo?: 'immagine' | 'codice'; imageUrl?: string; clickUrl?: string; cliente?: string; peso?: number; pixel?: string }

const eVideo = (u?: string) => /\.(mp4|webm)(\?|$)/i.test(u || '')

// Proporzione della grafica (larghezza/altezza), misurata sia sulle immagini sia sui video,
// così la scelta desktop/mobile è corretta anche con creatività video verticali. Timeout di
// sicurezza: se una grafica non si carica, non blocca la scelta (vale 1 = quadrata).
function misura(url: string): Promise<number> {
  return new Promise(resolve => {
    const fine = (r: number) => resolve(r > 0 ? r : 1)
    const t = setTimeout(() => fine(1), 1500)
    if (eVideo(url)) {
      const v = document.createElement('video')
      v.preload = 'metadata'; v.muted = true
      v.onloadedmetadata = () => { clearTimeout(t); fine(v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 1) }
      v.onerror = () => { clearTimeout(t); fine(1) }
      v.src = url
    } else {
      const img = new Image()
      img.onload = () => { clearTimeout(t); fine(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1) }
      img.onerror = () => { clearTimeout(t); fine(1) }
      img.src = url
    }
  })
}

export default function Topscroll() {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const [banner, setBanner] = useState<Banner | null>(null)
  const [chiuso, setChiuso] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const stratoRef = useRef<HTMLDivElement>(null)
  // una volta sola per montaggio: evita di richiedere di nuovo cambiando pagina (il layout resta montato)
  const chiesto = useRef(false)

  useEffect(() => {
    if (chiesto.current) return
    chiesto.current = true
    // frequenza: non più di una volta ogni 8 ore
    try {
      const v = JSON.parse(localStorage.getItem(LS_VISTO) || 'null')
      if (v && typeof v.t === 'number' && Date.now() - v.t < DURATA) return
    } catch { /* storage non disponibile: si mostra */ }
    // sulla pagina dell'informativa privacy non si mostra (lì c'è già la finestra consenso)
    if (/\/privacy\/?$/.test(pathname || '')) return
    if (senzaPubblicita()) return   // membership a pagamento: niente pubblicità

    let alive = true
    const pos = 'topscroll'
    fetch(`${ADMIN}/api/pubblico/banner?action=getBanners&position=${pos}${luogoBanner()}${posizioneBanner()}${paginaBanner(pathname)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(senzaTrattinoDeep)
      .then(async (arr: Banner[] | null) => {
        if (!alive || !Array.isArray(arr) || !arr.length) return
        // mai un topscroll sullo stesso evento della pagina (regola in lib/banner-link.ts)
        const ok = arr.filter(b => b.imageUrl && !stessoArgomento(pathname, b.imageUrl, b.clickUrl, b.cliente))
        if (!ok.length) return
        // scelta desktop/mobile: orizzontale sopra i 768 px, verticale sotto. Con una sola
        // grafica si usa quella (object-cover riempie comunque lo schermo).
        let scelto = ok[0]
        if (ok.length > 1) {
          const mobile = typeof window !== 'undefined' && window.innerWidth < 768
          const prop = await Promise.all(ok.map(b => misura(b.imageUrl!)))
          if (!alive) return
          let migliore = -1, punteggioMigliore = -Infinity
          ok.forEach((b, i) => {
            const r = prop[i]
            // su mobile premia il più verticale (r piccolo), su desktop il più orizzontale (r grande)
            const punteggio = mobile ? -r : r
            if (punteggio > punteggioMigliore) { punteggioMigliore = punteggio; migliore = i }
          })
          scelto = ok[migliore >= 0 ? migliore : 0]
        }
        setBanner(scelto)
        try { localStorage.setItem(LS_VISTO, JSON.stringify({ t: Date.now() })) } catch { /* ignora */ }
      })
      .catch(() => {})
    return () => { alive = false }
  }, [pathname])

  // Impression quando il banner compare + dissolvenza legata allo scroll (senza re-render)
  useEffect(() => {
    if (!banner) return
    fetch(`${ADMIN}/api/pubblico/banner?action=impression&id=${banner.id}`, { keepalive: true }).catch(() => {})
    if (banner.pixel) {
      let consenso = false
      try { consenso = localStorage.getItem('consenso') === 'si' } catch { /* privata */ }
      if (consenso) { const im = new Image(1, 1); im.src = banner.pixel }
    }
    const onScroll = () => {
      const strato = stratoRef.current
      if (!strato) return
      const h = window.innerHeight || 1
      const op = Math.max(0, Math.min(1, 1 - window.scrollY / h))
      strato.style.opacity = String(op)
      // quando è quasi sparito non deve più intercettare i clic sul contenuto sotto
      strato.style.pointerEvents = op <= 0.02 ? 'none' : 'auto'
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [banner])

  if (!banner || chiuso || !banner.imageUrl) return null

  const l = LABEL[lang] || LABEL.it
  const isVideo = eVideo(banner.imageUrl)
  const chiudi = () => { window.scrollTo({ top: 0 }); setChiuso(true) }
  const continua = () => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  const click = () => { fetch(`${ADMIN}/api/pubblico/banner?action=click&id=${banner.id}`, { keepalive: true }).catch(() => {}) }

  const creativo = isVideo ? (
    <video src={banner.imageUrl} autoPlay muted loop playsInline preload="auto"
      className="block w-full h-full object-cover" aria-label={l} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={banner.imageUrl} alt={banner.cliente || l} className="block w-full h-full object-cover" />
  )

  return (
    // blocco alto quanto lo schermo: il contenuto del sito comincia sotto di esso
    <div ref={wrapRef} data-topscroll className="relative w-full" style={{ height: '100svh' }}>
      {/* strato sticky: resta pieno schermo mentre si scorre il blocco, e sfuma con lo scroll */}
      <div ref={stratoRef} className="sticky top-0 h-[100svh] w-full overflow-hidden bg-card"
        style={{ opacity: 1, willChange: 'opacity' }}>
        {banner.clickUrl ? (
          <a href={banner.clickUrl} target="_blank" rel="noopener noreferrer sponsored"
            onClick={click} className="block w-full h-full">
            {creativo}
          </a>
        ) : creativo}

        {/* etichetta Pubblicità in alto a sinistra */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
          <span className="inline-block rounded bg-black/55 text-white text-[11px] font-semibold tracking-wide px-2 py-1 uppercase">{l}</span>
        </div>

        {/* X per chiudere, in alto a destra */}
        <button type="button" onClick={chiudi} aria-label={CHIUDI[lang] || CHIUDI.it}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 grid place-items-center w-11 h-11 rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {/* bottone Continua, in basso al centro */}
        <div className="absolute inset-x-0 bottom-6 sm:bottom-8 flex justify-center px-4">
          <button type="button" onClick={continua}
            className="inline-flex items-center gap-2 rounded-full bg-white/95 dark:bg-card text-ink shadow-lg px-5 py-3 font-cooper font-semibold text-[14px] sm:text-[15px] hover:bg-white dark:hover:bg-[#24272d] transition-colors">
            {CONTINUA[lang] || CONTINUA.it}
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
