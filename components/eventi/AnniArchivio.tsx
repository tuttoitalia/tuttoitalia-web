'use client'

import { useEffect, useState } from 'react'

// Pillole degli anni dell'archivio, fisse sotto la testata mentre si scorre: l'anno che si sta
// guardando e' evidenziato in grigio con bordo scuro, come i filtri attivi di /eventi.
export default function AnniArchivio({ anni, etichetta, prefisso }: { anni: { anno: string; n: number }[]; etichetta: string; prefisso: string }) {
  const [attivo, setAttivo] = useState(anni[0]?.anno)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(items => {
      const vis = items.filter(i => i.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      const anno = (vis[0]?.target as HTMLElement | undefined)?.dataset.anno
      if (anno) setAttivo(anno)
    }, { rootMargin: '-30% 0px -60% 0px' })
    anni.forEach(a => { const el = document.getElementById(`${prefisso}${a.anno}`); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [anni, prefisso])

  useEffect(() => {
    const a = document.getElementById(`${prefisso}pill-${attivo}`)
    const ul = a?.closest('ul')
    if (!a || !ul) return
    const sx = a.offsetLeft - ul.offsetLeft, dx = sx + a.offsetWidth
    if (sx < ul.scrollLeft) ul.scrollTo({ left: sx - 16, behavior: 'smooth' })
    else if (dx > ul.scrollLeft + ul.clientWidth) ul.scrollTo({ left: dx - ul.clientWidth + 16, behavior: 'smooth' })
  }, [attivo, prefisso])

  if (anni.length < 2) return null
  return (
    <nav aria-label={etichetta} className="sticky top-[var(--hdr-h,64px)] z-20 mt-6 -mx-4 md:mx-0 bg-[rgb(var(--bg)/.92)] backdrop-blur border-b border-line">
      <ul className="flex gap-2 overflow-x-auto px-4 md:px-0 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {anni.map(({ anno, n }) => {
          const on = anno === attivo
          return (
            <li key={anno} className="shrink-0">
              <a id={`${prefisso}pill-${anno}`} href={`#${prefisso}${anno}`} aria-current={on ? 'true' : undefined}
                className={`inline-flex items-center gap-1.5 h-[40px] rounded-full font-sans font-bold text-[14.5px] tabular-nums whitespace-nowrap transition-colors ${on
                  ? 'px-[15px] border-2 bg-[#e8e6e1] text-ink border-[#55524c] dark:bg-white/15 dark:border-[#b5b0a6]'
                  : 'px-4 border bg-card text-ink border-line hover:border-ink'}`}>
                {anno} <span className="font-medium text-meta">{n}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
