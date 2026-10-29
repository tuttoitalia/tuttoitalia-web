'use client'

import { useEffect, useState } from 'react'
import { IcEsterno } from './Icone'
import { attrBiglietti } from '@/lib/biglietti-click'

// Barra fissa in basso, solo su telefono e tablet (come Ticketmaster e Live Nation): compare
// quando il bottone dei biglietti della testata esce dallo schermo, con titolo, data e bottone.
export default function BarraBiglietti({ evento, titolo, quando, href, etichetta, oro, osserva }: {
  /** id dell'evento, per contare i clic sui biglietti (components/ContaBiglietti.tsx) */
  evento: string
  titolo: string
  quando: string
  href: string
  etichetta: string
  oro: boolean
  /** id dell'elemento che, finche' e' visibile, tiene nascosta la barra */
  osserva: string
}) {
  const [vedi, setVedi] = useState(false)
  useEffect(() => {
    const el = document.getElementById(osserva)
    if (!el || typeof IntersectionObserver === 'undefined') { setVedi(true); return }
    const io = new IntersectionObserver(([x]) => setVedi(!x.isIntersecting && x.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [osserva])

  return (
    <div aria-hidden={!vedi}
      className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,.12)] transition-transform duration-300 ${vedi ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}>
      <div className="flex items-center gap-3 max-w-[720px] mx-auto">
        <div className="min-w-0 flex-1">
          <p className="font-sans font-extrabold text-[15px] leading-5 text-ink truncate">{titolo}</p>
          <p className="font-sans text-[13px] leading-[18px] text-corpo truncate">{quando}</p>
        </div>
        <a href={href} target="_blank" rel="noopener noreferrer nofollow" tabIndex={vedi ? 0 : -1} {...attrBiglietti(evento, 1, 'barra')}
          className={`shrink-0 inline-flex items-center gap-2 h-[46px] px-5 rounded-full font-sans font-bold text-[15px] whitespace-nowrap ${oro ? 'bg-gradient-to-br from-[#e9b93c] to-[#c98f0e] text-[#2b1d00]' : 'bg-[#0a7343] text-white'}`}>
          {etichetta} <IcEsterno size={15} />
        </a>
      </div>
    </div>
  )
}
