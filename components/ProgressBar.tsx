'use client'

import { useEffect, useState } from 'react'

// Sottile linea rossa di avanzamento lettura, fissa al bordo alto dello schermo
// (sopra l'header): si riempie man mano che si scorre l'articolo. Nessun blocco
// col titolo — l'header sticky mostra già menu e contesto, e due barre sticky
// a top-0 si sovrapponevano.
export default function ProgressBar() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setPct(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[3px] pointer-events-none">
      <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
    </div>
  )
}
