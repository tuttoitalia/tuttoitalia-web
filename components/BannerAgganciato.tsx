'use client'

import { useEffect, useRef } from 'react'

// Banner leaderboard in cima all'articolo. Si aggancia sotto al menu fisso
// (alzato di 15px) e, scrollando, in modo LINEARE si rimpicciolisce e si sposta
// ad "agganciarsi" sopra la colonna "Articoli correlati" (a destra), diventando
// largo quanto quella colonna. La morph si completa entro circa 1/3 dello scroll
// della pagina. Su mobile (una colonna) si rimpicciolisce verso il centro.
//
// La transform è su un elemento INTERNO (non sullo sticky) per non romperne
// l'aggancio, e non altera il flusso: il testo sotto non si sposta.
//
// GAP: quanto il banner agganciato sta SOTTO il bordo del menu fisso. Deve essere
// positivo: se il banner si incastrasse a filo (o sopra) il menu, da rimpicciolito
// il bordo superiore finirebbe dietro al menu (z-index più alto) e sembrerebbe
// tagliato. Tenendolo più in basso resta intero e più vicino ad "Articoli
// correlati" (la cui colonna parte a hdr+96px, così sotto c'è spazio per lui).
const GAP = 20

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
    // Geometria calcolata una volta (e su resize): niente letture di layout nel
    // loop di scroll.
    let inizio = 0     // scrollY a cui il banner si aggancia
    let range = 800    // px di scroll su cui avviene la morph (~1/3 pagina)
    let sFull = 0.5    // scala finale
    let dxFull = 0     // spostamento orizzontale finale

    const misura = () => {
      banner.style.transform = 'none'
      const b = banner.getBoundingClientRect()
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      inizio = docTop(outer) - (hdr + GAP)
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      range = Math.max(300, maxScroll / 3 - inizio) // completa a ~1/3 dello scroll
      const col = window.innerWidth >= 1024 ? document.getElementById('correlati-col') : null
      if (col && b.width > 0) {
        const c = col.getBoundingClientRect()
        sFull = c.width / b.width          // largo quanto la colonna correlati
        dxFull = c.left - b.left           // spostato sopra quella colonna
      } else {
        // mobile / niente colonna: rimpicciolisce verso il centro
        sFull = 0.6
        dxFull = (b.width * (1 - sFull)) / 2
      }
      // Sicurezza: da agganciato il banner non deve MAI sforare il bordo destro
      // della finestra (se per un istante la geometria fosse letta storta, il
      // banner resterebbe intero ma tagliato dal margine: qui lo si rientra).
      const destroFinale = b.left + dxFull + b.width * sFull
      const sforo = destroFinale - (window.innerWidth - 8)
      if (sforo > 0) dxFull -= sforo
      applica()
    }

    const applica = () => {
      ticking = false
      const p = Math.min(1, Math.max(0, (window.scrollY - inizio) / range))
      const s = 1 - p * (1 - sFull)
      banner.style.transform = `translateX(${(p * dxFull).toFixed(1)}px) scale(${s.toFixed(4)})`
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
    // geometria dell'aggancio resta quella iniziale e il banner finisce storto o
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
    <div ref={outerRef} className="sticky top-[calc(var(--hdr-h,64px)+20px)] z-40 mt-6">
      {/* bg-page opaco così, mentre si rimpicciolisce/sposta, dietro non traspare
          il contenuto; origin alto-sinistra per ancorare l'angolo durante la morph. */}
      <div ref={bannerRef} className="container-tt py-2 bg-page origin-top-left">
        {children}
      </div>
    </div>
  )
}
