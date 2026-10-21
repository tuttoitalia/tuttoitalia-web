'use client'

import { useEffect, useRef } from 'react'

// Banner leaderboard in cima all'articolo. Da grande resta incollato SUBITO sotto
// il menu fisso, a tutta larghezza (come il sito storico). Comincia a rimpicciolirsi
// e a spostarsi in basso a DESTRA appena SPUNTA la linea rossa di lettura, ed è
// completamente agganciato sopra la colonna "Articoli correlati" (largo quanto
// quella colonna) prima che la linea rossa raggiunga il bottone "Home". Su mobile
// (una colonna) si rimpicciolisce verso il centro.
//
// La transform è su un elemento INTERNO (non sullo sticky) per non romperne
// l'aggancio, e non altera il flusso: il testo sotto non si sposta.
const ALZA = 15     // da grande: incollato 15px sotto il bordo del menu (com'era prima)
const DOCK_TOP = 16 // da agganciato: il bordo ALTO scende a 16px SOTTO il menu (non dietro), verso i correlati

export default function BannerAgganciato({ children }: { children: React.ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const outer = outerRef.current
    const banner = bannerRef.current
    if (!outer || !banner) return
    // Il fade (svanire prima di toccare lo skyscraper) è rapido e morbido.
    banner.style.transition = 'opacity .18s ease'

    // Posizione naturale nel documento (offsetTop non è toccato da sticky/transform).
    const docTop = (el: HTMLElement) => {
      let y = 0
      let n: HTMLElement | null = el
      while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
      return y
    }

    let rafId = 0
    let ticking = false
    // Geometria calcolata una volta (e su resize/caricamento): niente letture di
    // layout nel loop di scroll.
    let inizio = 0     // scrollY a cui INIZIA il rimpicciolimento (~1/3 dell'articolo)
    let range = 800    // px di scroll su cui avviene la morph (~da 1/3 a 2/3 dell'articolo)
    let sFull = 0.5    // scala finale
    let dxFull = 0     // spostamento orizzontale finale (verso la colonna correlati)
    let dyFull = 0     // spostamento verticale finale (scende sotto il menu)
    let skyEl: HTMLElement | null = null  // skyscraper: ultimo elemento della colonna correlati
    // Cornice grigia del banner: da agganciato si STRINGE attorno al creativo (niente
    // fasce grigie ai lati), cosi' il creativo occupa quasi tutta la larghezza della
    // colonna con solo un piccolo margine (13.10.2026).
    let cornice: HTMLElement | null = null
    let corniceW0 = 0  // larghezza cornice da grande
    let corniceW1 = 0  // larghezza cornice stretta attorno al creativo

    const misura = () => {
      banner.style.transform = 'none'
      banner.style.setProperty('--ad-s', '1')
      cornice = banner.querySelector<HTMLElement>('[data-banner-slot] > *')
      if (cornice) cornice.style.width = ''
      const b = banner.getBoundingClientRect()
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      const y = window.scrollY
      const vh = window.innerHeight
      skyEl = (document.getElementById('correlati-col')?.lastElementChild as HTMLElement) || null
      // REGOLA: il rimpicciolimento PARTE quando spunta la linea rossa di lettura
      // (stessa soglia della ProgressBar: il corpo entra sotto l'header) e si
      // COMPLETA prima che la linea rossa arrivi sotto il bottone "Home", cioè entro
      // una piccola frazione della barra. Fino a lì il banner resta grande.
      const corpo = document.getElementById('art-corpo')
      const fine = document.getElementById('art-fine')
      if (corpo && fine) {
        const startY = corpo.getBoundingClientRect().top + y   // qui SPUNTA la linea (pct=0)
        const endY = fine.getBoundingClientRect().top + y
        const redStart = startY - hdr
        let redEnd = endY - vh * 0.85                          // pct=100 (come ProgressBar)
        if (redEnd <= redStart) redEnd = endY - hdr
        // frazione della barra a cui la linea rossa raggiunge il bottone "Home"
        const home = document.querySelector('header nav a')
        const hr = home ? home.getBoundingClientRect() : null
        const homeRight = hr && hr.width > 0 ? hr.right : window.innerWidth * 0.14
        const pHome = Math.min(0.9, Math.max(0.03, homeRight / window.innerWidth))
        inizio = redStart                                      // parte quando spunta la linea
        range = Math.max(60, (redEnd - redStart) * pHome * 0.9) // completo poco PRIMA di "Home"
      } else {
        // fallback (nessun articolo in pagina): si aggancia e si rimpicciolisce
        // come prima, entro ~1/3 dello scroll totale.
        inizio = docTop(outer) - (hdr - ALZA)
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        range = Math.max(300, maxScroll / 3 - inizio)
      }
      const col = window.innerWidth >= 1024 ? document.getElementById('correlati-col') : null
      if (col && b.width > 0) {
        // Allinea il RIQUADRO del banner al CONTENUTO della colonna "Articoli
        // correlati" (stesso bordo sinistro e destro delle notizie e dello
        // skyscraper), scontando i padding di colonna e banner.
        const c = col.getBoundingClientRect()
        const ccs = getComputedStyle(col)
        const cPadL = parseFloat(ccs.paddingLeft) || 0
        const cPadR = parseFloat(ccs.paddingRight) || 0
        const contentLeft = c.left + cPadL
        const contentW = Math.max(1, c.width - cPadL - cPadR)
        // Larghezza VISIBILE del creativo: l'immagine e' object-contain dentro uno spazio
        // largo quanto la pagina, quindi si ricava dalle sue proporzioni.
        const f = cornice ? cornice.getBoundingClientRect() : b
        corniceW0 = f.width
        corniceW1 = f.width
        const media = cornice?.querySelector<HTMLImageElement | HTMLVideoElement>('img, video')
        if (cornice && media) {
          const m = media.getBoundingClientRect()
          const nw = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth
          const nh = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight
          const visW = nw > 0 && nh > 0 ? Math.min(m.width, (m.height * nw) / nh) : m.width
          const spazio = media.parentElement ? media.parentElement.getBoundingClientRect().width : m.width
          corniceW1 = Math.min(f.width, visW + (f.width - spazio))
        }
        // Bordo sinistro allineato ai correlati; il riquadro è 100px più grande
        // VERSO DESTRA (scala uniforme → mantiene la proporzione 16:9, cresce anche
        // in altezza), sfruttando lo spazio bianco, senza uscire dallo schermo.
        const EXTRA = 100
        let targetW = contentW + EXTRA
        // clientWidth: senza la barra di scorrimento verticale (innerWidth la include)
        const maxRight = document.documentElement.clientWidth - 8
        if (contentLeft + targetW > maxRight) targetW = Math.max(contentW, maxRight - contentLeft)
        sFull = targetW / Math.max(1, corniceW1)
        dxFull = contentLeft - b.left - sFull * (f.left - b.left)
        // Da agganciato scende da hdr-15 a hdr+16: bordo alto sotto il menu, verso i correlati.
        dyFull = ALZA + DOCK_TOP
      } else {
        // mobile / niente colonna: NIENTE rimpicciolimento: resta a piena
        // larghezza, già allineato al contenuto (notizie e skyscraper).
        sFull = 1
        dxFull = 0
        dyFull = 0
        corniceW1 = corniceW0
      }
      applica()
    }

    const applica = () => {
      ticking = false
      const p = Math.min(1, Math.max(0, (window.scrollY - inizio) / range))
      const s = 1 - p * (1 - sFull)
      if (cornice && corniceW1 < corniceW0) cornice.style.width = p > 0 ? `${(corniceW0 + p * (corniceW1 - corniceW0)).toFixed(1)}px` : ''
      banner.style.transform = `translate(${(p * dxFull).toFixed(1)}px, ${(p * dyFull).toFixed(1)}px) scale(${s.toFixed(4)})`
      // La scritta "Pubblicita'" non si rimpicciolisce: resta grande come negli altri banner.
      banner.style.setProperty('--ad-s', s.toFixed(4))
      banner.style.willChange = p > 0 && p < 1 ? 'transform' : 'auto'
      // Svanisci (fade rapido) PRIMA di toccare lo skyscraper: quando la base del
      // banner si avvicina alla cima dello skyscraper, l'opacità cala a 0 negli
      // ultimi ~26px, così non lo tocca mai.
      let op = 1
      if (skyEl) {
        const gap = skyEl.getBoundingClientRect().top - banner.getBoundingClientRect().bottom
        if (gap < 30) op = Math.max(0, Math.min(1, (gap - 4) / 26))
      }
      banner.style.opacity = op.toFixed(3)
      // Svanito non deve piu' prendere i clic: restava invisibile sopra la pagina
      // e copriva i banner e i link che ci scorrevano sotto.
      banner.style.pointerEvents = op > 0.05 ? 'auto' : 'none'
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      rafId = requestAnimationFrame(applica)
    }

    misura()
    // Le creatività dell'ad-server arrivano in modo ASINCRONO (fetch + load
    // dell'immagine) e cambiano l'ingombro DOPO il mount: se non rimisuriamo, la
    // geometria resta quella iniziale e il banner agganciato finisce storto o
    // tagliato fuori schermo. Rimisura quando qualcosa cambia misura o carica.
    // Rimisura solo per cambi veri (larghezza, contenuti caricati): la scritta
    // "Pubblicita'" che cresce mentre il banner si rimpicciolisce cambia di poco
    // l'altezza e non deve far ripartire la misura a ogni scroll.
    let ultimaW = 0, ultimaH = 0
    const ro = new ResizeObserver(() => {
      const w = outer.offsetWidth, h = document.body.offsetHeight
      if (w === ultimaW && Math.abs(h - ultimaH) < 60) return
      ultimaW = w; ultimaH = h
      misura()
    })
    ro.observe(outer)
    ro.observe(document.body)
    const col0 = document.getElementById('correlati-col')
    if (col0) ro.observe(col0)
    banner.querySelectorAll('img, video').forEach(m => {
      m.addEventListener('load', misura, { once: true })
      m.addEventListener('loadeddata', misura, { once: true })
    })
    const t1 = window.setTimeout(misura, 400)
    const t2 = window.setTimeout(misura, 1500)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', misura, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', misura)
    }
  }, [])

  return (
    // pointer-events-none: lo sticky resta grande quanto il banner a piena misura
    // anche quando questo si rimpicciolisce nell'angolo, e senza questa classe
    // quel riquadro vuoto e invisibile bloccava i clic su tutto cio' che gli
    // passava sotto (es. il banner Zurich Wine Festival in fondo all'articolo).
    // I clic li prende solo il banner interno, dove si vede davvero.
    // overflow-x-clip: agganciato a destra, il riquadro del banner (largo quanto la
    // pagina, rimpicciolito) usciva oltre il bordo destro dello schermo e allargava
    // tutta la pagina (scorrimento orizzontale, linea rossa piu' lunga dell'header).
    // clip, a differenza di hidden, non rompe lo sticky.
    <div ref={outerRef} className="pointer-events-none sticky top-[calc(var(--hdr-h,64px)-15px)] z-40 mt-6 overflow-x-clip">
      {/* Senza sfondo (21.10.2026): la cornice ora e' larga quanto il banner e uno sfondo pieno
          copriva la foto dell'articolo accanto. Clic solo sulla cornice, non sull'area vuota.
          origin alto-sinistra per ancorare l'angolo durante la morph. */}
      <div ref={bannerRef} className="banner-agganciato pointer-events-none [&_[data-banner-slot]>*]:pointer-events-auto container-tt py-2 origin-top-left">
        {children}
      </div>
    </div>
  )
}
