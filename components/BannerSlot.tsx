'use client'

import { useEffect, useRef, useState } from 'react'

// URL della piattaforma (my.tuttoitalia.ch) che serve i banner delle campagne.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Banner = {
  id: string
  tipo: 'image' | 'video'
  url: string          // jpeg/gif/png o mp4/webm
  href: string         // link di destinazione (redirect tracciato)
  alt?: string
  width?: number
  height?: number
}

// Slot pubblicitario: chiede alla piattaforma un banner per lo slot indicato e lo mostra.
// Supporta jpeg/gif/png e video. Traccia impression e click. Se non c'è banner, non mostra nulla.
export default function BannerSlot({ slot, className = '' }: { slot: string; className?: string }) {
  const [banner, setBanner] = useState<Banner | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    fetch(`${ADMIN}/api/pubblico/banner?slot=${encodeURIComponent(slot)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && d && d.url) setBanner(d) })
      .catch(() => {})
    return () => { alive = false }
  }, [slot])

  // impression quando entra in viewport
  useEffect(() => {
    if (!banner || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        fetch(`${ADMIN}/api/pubblico/banner/impression?id=${banner.id}`, { method: 'POST', keepalive: true }).catch(() => {})
        io.disconnect()
      }
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [banner])

  if (!banner) return null

  const media = banner.tipo === 'video'
    ? <video src={banner.url} autoPlay muted loop playsInline className="w-full h-auto rounded-lg" />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src={banner.url} alt={banner.alt || 'Pubblicità'} loading="lazy" className="w-full h-auto rounded-lg" />

  return (
    <div ref={ref} className={`w-full flex justify-center ${className}`}>
      <a href={`${ADMIN}/api/pubblico/banner/click?id=${banner.id}`} target="_blank" rel="noopener noreferrer sponsored"
        className="block max-w-full">
        {media}
      </a>
    </div>
  )
}
