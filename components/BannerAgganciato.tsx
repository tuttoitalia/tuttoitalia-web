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

    const misura = () => {
      banner.style.transform = 'none'
      const b = banner.getBoundingClientRect()
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      const y = window.scrollY
      const vh = window.innerHeight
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
        const c = col.getBoundingClientRect()
        sFull = c.width / b.width          // largo quanto la colonna correlati
        dxFull = c.left - b.left           // spostato sopra quella colonna (a destra)
        // Da piccolo scende da hdr-15 (posizione da grande) a hdr+16: così il bordo
        // alto non finisce dietro al menu (niente taglio) e va verso i correlati.
        dyFull = ALZA + DOCK_TOP
      } else {
        // mobile / niente colonna: rimpicciolisce verso il centro, senza scendere
        sFull = 0.6
        dxFull = (b.width * (1 - sFull)) / 2
        dyFull = 0
      }
      // Sicurezza: da agganciato il banner non deve MAI sforare il bordo destro
      // della finestra (se per un istante la geometria fosse letta storta).
      const destroFinale = b.left + dxFull + b.width * sFull
      const sforo = destroFinale - (window.innerWidth - 8)
      if (sforo > 0) dxFull -= sforo
      applica()
    }

    const applica = () => {
      ticking = false
      const p = Math.min(1, Math.max(0, (window.scrollY - inizio) / range))
      const s = 1 - p * (1 - sFull)
      banner.style.transform = `translate(${(p * dxFull).toFixed(1)}px, ${(p * dyFull).toFixed(1)}px) scale(${s.toFixed(4)})`
      banner.style.willChange = p > 0 && p < 1 ? 'transform' : 'auto'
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
    const ro = new ResizeObserver(() => misura())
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
    <div ref={outerRef} className="sticky top-[calc(var(--hdr-h,64px)-15px)] z-40 mt-6">
      {/* bg-page opaco così, mentre si rimpicciolisce/sposta, dietro non traspare
          il contenuto; origin alto-sinistra per ancorare l'angolo durante la morph. */}
      <div ref={bannerRef} className="container-tt py-2 bg-page origin-top-left">
        {children}
      </div>
    </div>
  )
}
