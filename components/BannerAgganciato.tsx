'use client'

import { useEffect, useRef } from 'react'

// Banner leaderboard in cima all'articolo: si AGGANCIA sotto al menu fisso e,
// scrollando in giù, si rimpicciolisce in modo LINEARE fino al 50% verso il
// centro (transform-origin: alto-centro), seguendo gradualmente lo scroll.
// È alzato di 15px rispetto al bordo inferiore del menu.
//
// La scala è su un elemento INTERNO (non sull'elemento sticky) perché applicare
// una transform all'elemento sticky ne romperebbe l'aggancio. La transform non
// cambia il flusso: il testo sotto non si sposta mentre il banner si stringe.
const RANGE = 400 // px di scroll su cui il banner passa da 100% a 50%
const ALZA = 15   // px di cui il banner è più in alto

export default function BannerAgganciato({ children }: { children: React.ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const outer = outerRef.current
    const scale = scaleRef.current
    if (!outer || !scale) return

    // Posizione naturale del banner nel documento (stabile: offsetTop non è
    // toccato né dallo sticky né dalla transform).
    const docTop = (el: HTMLElement) => {
      let y = 0
      let n: HTMLElement | null = el
      while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
      return y
    }

    let rafId = 0
    let ticking = false
    const applica = () => {
      ticking = false
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      const stickTop = hdr - ALZA
      const inizio = docTop(outer) - stickTop           // scrollY a cui si aggancia
      const p = Math.min(1, Math.max(0, (window.scrollY - inizio) / RANGE))
      scale.style.transform = `scale(${1 - 0.5 * p})`
      // promuovi al compositor solo mentre si sta rimpicciolendo
      scale.style.willChange = p > 0 && p < 1 ? 'transform' : 'auto'
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      rafId = requestAnimationFrame(applica)
    }

    applica()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={outerRef} className="sticky top-[calc(var(--hdr-h,64px)-15px)] z-40 mt-6">
      <div ref={scaleRef} className="bg-page origin-top will-change-transform">
        <div className="container-tt py-2">
          {children}
        </div>
      </div>
    </div>
  )
}
