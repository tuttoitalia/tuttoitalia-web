'use client'

import { useEffect, useState } from 'react'

// Barra di avanzamento lettura sticky con il titolo dell'articolo,
// identica a quella del sito storico (linea rossa su linea grigia).
export default function ProgressBar({ title }: { title: string }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    function onScroll() {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setPct(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="sticky top-0 z-30 bg-white">
      <div className="container-tt">
        <div className="text-center py-4 font-cooper font-semibold text-[14px] text-ink truncate">{title}</div>
      </div>
      <div className="w-full h-[2px] bg-line relative">
        <div className="absolute top-0 left-0 h-[2px] bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
