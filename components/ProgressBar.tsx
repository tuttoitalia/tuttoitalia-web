'use client'

import { useEffect, useState } from 'react'

// Barra di avanzamento lettura: una LINEA ROSSA in cima allo schermo che si
// riempie man mano che si scorre l'articolo. È fissa (fixed) e sopra a tutto,
// quindi NON crea blocchi che si "incollano" sotto l'header (quello era il bug
// della vecchia versione sticky col titolo). Il resto della pagina — banner,
// titolo — scorre normalmente.
export default function ProgressBar() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setPct(max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-[70] h-[4px] pointer-events-none">
      <div
        className="h-full bg-primary shadow-[0_0_8px_rgba(195,13,13,0.6)] transition-[width] duration-100 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
