'use client'

import { useEffect, useRef, useState } from 'react'

// Skyscraper nella colonna SINISTRA dell'articolo, sotto «Salva articolo»: compare con una
// dissolvenza quando si è scesi dentro al corpo dell'articolo (Cirano, 03.11.2026), poi resta
// agganciato allo scroll come il box evento. Così a destra restano solo il banner agganciato
// in cima e gli «Articoli correlati». La soglia è circa 180 px dentro al corpo (#art-corpo).
export default function SkyscraperSinistra({ children, sticky = true, className = '' }: { children: React.ReactNode; sticky?: boolean; className?: string }) {
  const [visibile, setVisibile] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const corpo = document.getElementById('art-corpo')
    let rafId = 0
    let ticking = false
    const calc = () => {
      ticking = false
      const soglia = (corpo ? corpo.offsetTop : 0) + 180
      setVisibile(window.scrollY > soglia)
    }
    const onScroll = () => { if (!ticking) { ticking = true; rafId = requestAnimationFrame(calc) } }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', calc)
    calc()
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', calc)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden={!visibile}
      className={`${className} ${sticky ? 'lg:sticky lg:top-[calc(var(--hdr-h,64px)+96px)]' : ''} motion-safe:transition-opacity motion-safe:duration-500`}
      style={{ opacity: visibile ? 1 : 0, pointerEvents: visibile ? 'auto' : 'none' }}
    >
      {children}
    </div>
  )
}
