'use client'

import { createContext, useEffect, useRef, useState } from 'react'

// Altezza (px) che il creativo ha a disposizione dentro lo skyscraper sinistro, letta da
// BannerSlot: sceglie una campagna che ci sta intera e non la taglia mai (Cirano, 04.11.2026).
// 0 = non ancora misurata; fuori dallo skyscraper il contesto non c'e' (undefined).
export const AltezzaBanner = createContext<number | undefined>(undefined)

// Scritta "Pubblicita'" sopra il creativo (ad-label + mb-2.5) e margine dal fondo dello schermo
const SCRITTA = 34
const MARGINE_FONDO = 16
const MINIMO = 200

// Skyscraper nella colonna SINISTRA dell'articolo, sotto «Salva articolo»: compare con una
// dissolvenza quando si è scesi dentro al corpo dell'articolo (Cirano, 03.11.2026), poi resta
// agganciato allo scroll come il box evento. Così a destra restano solo il banner agganciato
// in cima e gli «Articoli correlati». La soglia è circa 180 px dentro al corpo (#art-corpo).
// Misura anche lo spazio fino al fondo dello schermo, sotto il box evento con cui è agganciato:
// con un box alto o uno schermo basso un 300x600 non ci starebbe e verrebbe tagliato.
export default function SkyscraperSinistra({ children, sticky = true, className = '' }: { children: React.ReactNode; sticky?: boolean; className?: string }) {
  const [visibile, setVisibile] = useState(false)
  const [altezza, setAltezza] = useState(0)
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
    // Spazio = schermo meno: cima dell'aggancio (header + 16), quanto c'e' sopra lo skyscraper
    // nel blocco agganciato (box evento), scritta "Pubblicita'" e margine in fondo.
    const misura = () => {
      const el = ref.current
      if (!el) return
      const blocco = sticky ? el : el.parentElement || el
      // la cima di base (header + 16) si legge senza la centratura messa qui sotto
      if (!sticky) blocco.style.removeProperty('top')
      const cima = parseFloat(getComputedStyle(blocco).top) || 0
      const sopra = el.getBoundingClientRect().top - blocco.getBoundingClientRect().top
      const h = Math.floor(window.innerHeight - cima - sopra - SCRITTA - MARGINE_FONDO)
      setAltezza(a => (Math.abs(a - h) < 8 ? a : Math.max(120, h)))
      // Da solo nella colonna (nessun box evento sopra, ne' altri box che verranno): agganciato a meta'
      // dello schermo sotto l'header, qualunque sia l'altezza del creativo (Cirano, 04.11.2026)
      if (!sticky && sopra <= 8 && el.offsetHeight > 0) {
        const header = cima - 16
        blocco.style.top = `${Math.max(cima, Math.round(header + (window.innerHeight - header - el.offsetHeight) / 2))}px`
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; rafId = requestAnimationFrame(calc) } }
    const onResize = () => { calc(); misura() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    // il box evento sopra cambia altezza (date, foto caricate) o arriva il creativo: si rimisura
    const ro = new ResizeObserver(misura)
    if (ref.current?.parentElement) ro.observe(ref.current.parentElement)
    if (ref.current) ro.observe(ref.current)
    calc()
    misura()
    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [sticky])
  // Sotto i 200 px liberi (box evento alto, schermo basso) il banner sarebbe un francobollo:
  // lo spazio resta vuoto (Cirano, 04.11.2026: «i banner non vengano mai tagliati»)
  const troppoBasso = altezza > 0 && altezza < MINIMO
  return (
    <div
      ref={ref}
      aria-hidden={!visibile}
      className={`${className} ${sticky ? 'lg:sticky lg:top-[calc(var(--hdr-h,64px)+96px)]' : ''} motion-safe:transition-opacity motion-safe:duration-500`}
      style={{ opacity: visibile ? 1 : 0, pointerEvents: visibile ? 'auto' : 'none' }}
    >
      {!troppoBasso && <AltezzaBanner.Provider value={altezza}>{children}</AltezzaBanner.Provider>}
    </div>
  )
}
