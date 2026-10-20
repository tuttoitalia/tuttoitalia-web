'use client'

import { useEffect, useState } from 'react'

// Menu delle sezioni della scheda, fisso sotto la testata del sito mentre si scorre (come le
// schede di Ticketmaster): pillole che scorrono di lato su telefono, la sezione in vista e' evidenziata.
export default function NavSezioni({ voci, etichetta }: { voci: { id: string; testo: string }[]; etichetta: string }) {
  const [attiva, setAttiva] = useState(voci[0]?.id)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(items => {
      const vis = items.filter(i => i.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (vis[0]) setAttiva(vis[0].target.id)
    }, { rootMargin: '-35% 0px -55% 0px' })
    voci.forEach(v => { const el = document.getElementById(v.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [voci])

  // la pillola attiva resta in vista anche quando il menu scorre di lato
  useEffect(() => {
    // solo di lato, dentro il menu: scrollIntoView sposterebbe anche la pagina
    const a = document.getElementById(`ev-nav-${attiva}`)
    const ul = a?.closest('ul')
    if (!a || !ul) return
    const sx = a.offsetLeft - ul.offsetLeft, dx = sx + a.offsetWidth
    if (sx < ul.scrollLeft) ul.scrollTo({ left: sx - 16, behavior: 'smooth' })
    else if (dx > ul.scrollLeft + ul.clientWidth) ul.scrollTo({ left: dx - ul.clientWidth + 16, behavior: 'smooth' })
  }, [attiva])

  // Clic su una pillola: la pagina scorre dolcemente fino alla sezione (prima saltava di colpo)
  // e si ferma sotto la testata del sito e questo menu, che restano fissi in alto.
  // Chi ha chiesto al sistema di ridurre le animazioni salta come prima.
  const vai = (ev: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    ev.preventDefault()
    const hdr = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 64
    const nav = ev.currentTarget.closest('nav')?.getBoundingClientRect().height || 0
    const y = el.getBoundingClientRect().top + window.scrollY - hdr - nav - 12
    const ridotto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: Math.max(0, y), behavior: ridotto ? 'auto' : 'smooth' })
    history.replaceState(null, '', `#${id}`)
    setAttiva(id)
  }

  if (voci.length < 3) return null
  return (
    <nav aria-label={etichetta} className="sticky top-[var(--hdr-h,64px)] z-30 -mx-4 md:mx-0 mt-6 bg-[rgb(var(--bg)/.92)] backdrop-blur border-b border-line">
      <ul className="flex gap-2 overflow-x-auto px-4 md:px-0 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {voci.map(v => (
          <li key={v.id} className="shrink-0">
            <a id={`ev-nav-${v.id}`} href={`#${v.id}`} onClick={ev => vai(ev, v.id)} aria-current={attiva === v.id ? 'true' : undefined}
              className={`inline-flex items-center h-[40px] px-4 rounded-full font-sans font-bold text-[14px] whitespace-nowrap transition-colors ${attiva === v.id ? 'bg-ink text-[rgb(var(--bg))]' : 'bg-card border border-line text-ink hover:border-ink'}`}>
              {v.testo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
