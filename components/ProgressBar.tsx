'use client'

import { useEffect, useState } from 'react'

// Barra di avanzamento lettura: una LINEA ROSSA appena SOTTO l'header fisso, che
// si riempie man mano che si scorre l'ARTICOLO. Lo 0% è all'inizio del corpo, il
// 100% (piena fino al bordo destro) quando il box autore "Scritto da …" arriva
// IN BASSO allo schermo, non quando tocca il menu né a fine pagina. Arrivata al
// 100% (autore letto) la linea SVANISCE con un fade; tornando su riappare. È fixed
// e sopra a tutto. Con il menu a pillola (schermo largo e basso) sta in cima al browser:
// --barra-top, impostata da Header.tsx.
export default function ProgressBar() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let ticking = false
    const calcola = () => {
      ticking = false
      const inizioEl = document.getElementById('art-corpo')
      const fineEl = document.getElementById('art-fine')
      if (!inizioEl || !fineEl) { setPct(0); return }
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
      const vh = window.innerHeight
      const y = window.scrollY
      const startY = inizioEl.getBoundingClientRect().top + y          // inizio corpo
      const endY = fineEl.getBoundingClientRect().top + y              // fine articolo (box autore)
      // 0% quando il corpo entra sotto l'header; 100% quando il box autore
      // "Scritto da …" arriva IN BASSO allo schermo (0.85 dell'altezza), cioè
      // quando lo si legge a fondo pagina.
      const start = startY - hdr
      // Se l'articolo è più CORTO dello schermo, quel punto cadrebbe PRIMA
      // dell'inizio e la barra resterebbe a 0 (linea invisibile): in quel caso la
      // si completa entro la fine dell'articolo. Così la linea c'è SEMPRE.
      let end = endY - vh * 0.85
      if (end <= start) end = endY - hdr
      const p = end > start ? (y - start) / (end - start) : 1
      setPct(Math.min(100, Math.max(0, p * 100)))
    }
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(calcola) }
    calcola()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Quando la barra è piena (100%, cioè si è arrivati a leggere l'autore) la linea
  // rossa SVANISCE con un fade; se si torna su, riappare.
  const finita = pct >= 99.5
  return (
    <div className="fixed left-0 right-0 z-[70] h-[4px] pointer-events-none" style={{ top: 'var(--barra-top, var(--hdr-h, 64px))' }}>
      <div
        className="h-full bg-primary ease-out"
        style={{ width: `${pct}%`, opacity: finita ? 0 : 1, transition: 'width .1s ease-out, opacity .6s ease' }}
      />
    </div>
  )
}
