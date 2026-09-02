'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { BANNER_SEGNAPOSTO } from '@/lib/banner-placeholder'
import AdCode from '@/components/AdCode'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LABEL: Record<string, string> = { it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising' }

// Mappa slot sito -> posizione nella timeline del gestionale (come BannerSlot).
// Così i background banner sono GESTITI e PIANIFICATI dalla timetable di
// my.tuttoitalia.ch. Se una posizione non ha campagne attive → segnaposto.
const POSIZIONE: Record<string, string> = {
  'home-bg-1': 'home_background',
  'home-bg-2': 'home_background_2',
}

type Banner = { id: string; tipo?: 'immagine' | 'codice'; imageUrl?: string; clickUrl?: string; cliente?: string; codice?: string }

// Background banner (wallpaper) a tutta larghezza che si RIVELA scorrendo:
// immagine fissa (parallasse, sm:bg-fixed) mentre il contenuto scorre; su mobile
// scorre normale. Il creativo arriva dall'ad-server (timeline campagne); se non
// c'è una campagna attiva mostra un creativo segnaposto dal pool "background".
export default function BackgroundBanner({ slot }: { slot: string }) {
  const [banner, setBanner] = useState<Banner | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')

  const pool = BANNER_SEGNAPOSTO.background || []
  const placeholder = pool.length
    ? pool[Math.abs([...slot].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % pool.length]
    : null

  useEffect(() => {
    let alive = true
    const pos = POSIZIONE[slot] ?? (slot.startsWith('articolo') ? 'articolo_background' : slot)
    fetch(`${ADMIN}/api/pubblico/banner?action=getBanners&position=${encodeURIComponent(pos)}`)
      .then(r => (r.ok ? r.json() : null))
      .then((arr: Banner[] | null) => {
        if (alive && Array.isArray(arr) && arr.length) setBanner(arr[Math.floor(Math.random() * arr.length)])
      })
      .catch(() => {})
    return () => { alive = false }
  }, [slot])

  useEffect(() => {
    if (!banner || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        fetch(`${ADMIN}/api/pubblico/banner?action=impression&id=${banner.id}`, { keepalive: true }).catch(() => {})
        io.disconnect()
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [banner])

  const codice = banner?.tipo === 'codice' ? banner.codice : null
  const img = banner?.imageUrl || placeholder
  if (!codice && !img) return null

  const sfondo = (
    <div
      className="w-full h-[56vh] min-h-[320px] max-h-[660px] bg-center bg-cover sm:bg-fixed"
      style={{ backgroundImage: `url("${img}")` }}
      role="img"
      aria-label={LABEL[lang] || LABEL.it}
    />
  )

  return (
    <section ref={ref} className="w-full my-12">
      <div className="ad-label mb-2">{LABEL[lang] || LABEL.it}</div>
      {codice ? (
        <div className="container-tt"><AdCode html={codice} /></div>
      ) : banner?.clickUrl ? (
        <a href={banner.clickUrl} target="_blank" rel="noopener noreferrer sponsored" className="block"
          onClick={() => { fetch(`${ADMIN}/api/pubblico/banner?action=click&id=${banner.id}`, { keepalive: true }).catch(() => {}) }}>
          {sfondo}
        </a>
      ) : sfondo}
    </section>
  )
}
