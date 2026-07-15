'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { UI, langFromPath } from '@/lib/i18n'

// URL della piattaforma (my.tuttoitalia.ch) che serve i banner delle campagne.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Banner = {
  id: string
  tipo: 'image' | 'video'
  url: string          // jpeg/gif/png o mp4/webm
  href: string         // link di destinazione (redirect tracciato)
  alt?: string
}

export type BannerVariant = 'leaderboard' | 'square' | 'vertical' | 'sidebar'

const LABEL: Record<string, string> = {
  it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising',
}

// Dimensioni/limiti immagine per variante (come sul sito storico)
const MEDIA_CLASS: Record<BannerVariant, string> = {
  leaderboard: 'max-h-[160px] w-auto max-w-full',
  square: 'max-h-[500px] w-auto max-w-full',
  vertical: 'max-h-[600px] w-auto max-w-full',
  sidebar: 'w-full h-auto max-w-[420px]',
}

// Spazio pubblicitario: chiede alla piattaforma un banner per lo slot indicato.
// Se non c'è una campagna attiva mostra un "house banner" così lo spazio resta visibile.
export default function BannerSlot({
  slot,
  variant = 'square',
  lang: langProp,
  label = 'bottom',
  className = '',
}: {
  slot: string
  variant?: BannerVariant
  lang?: string
  label?: 'top' | 'bottom' | 'none'
  className?: string
}) {
  const [banner, setBanner] = useState<Banner | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  // se non viene passata la lingua, la deriva dal percorso (componente montato una sola volta)
  const lang = langProp || langFromPath(pathname || '/')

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

  const adLabel = <div className="ad-label">{LABEL[lang] || LABEL.it}</div>

  let content: React.ReactNode
  if (banner) {
    const media = banner.tipo === 'video'
      ? <video src={banner.url} autoPlay muted loop playsInline className={MEDIA_CLASS[variant]} />
      // eslint-disable-next-line @next/next/no-img-element
      : <img src={banner.url} alt={banner.alt || 'Pubblicità'} loading="lazy" className={MEDIA_CLASS[variant]} />
    content = (
      <a href={`${ADMIN}/api/pubblico/banner/click?id=${banner.id}`} target="_blank" rel="noopener noreferrer sponsored"
        className="inline-block max-w-full">
        {media}
      </a>
    )
  } else {
    // House banner: lo spazio resta visibile e promuove la pubblicità sul portale
    const boxClass =
      variant === 'leaderboard' ? 'w-full max-w-[1000px] h-[110px] sm:h-[160px]' :
      variant === 'vertical' ? 'w-full max-w-[340px] aspect-[3/4]' :
      variant === 'sidebar' ? 'w-full max-w-[420px] aspect-square' :
      'w-full max-w-[500px] aspect-[2/1] sm:aspect-[5/2]'
    const t = UI[lang as keyof typeof UI] || UI.it
    content = (
      <a href="/pubblicita/" className={`${boxClass} border border-line bg-white flex flex-col items-center justify-center gap-2 px-6 text-center hover:border-adlabel transition-colors`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="tuttoItalia.ch" className="h-6 sm:h-8 w-auto opacity-80" />
        <span className="font-cooper font-bold text-ink text-base sm:text-lg leading-tight">{t.adQui}</span>
        <span className="font-sans text-[13px] text-adlabel leading-snug hidden sm:block">{t.adSub}</span>
        <span className="font-cooper font-semibold text-[13px] text-primary underline underline-offset-2">{t.adCta}</span>
      </a>
    )
  }

  return (
    <div ref={ref} className={`w-full ${className}`}>
      {label === 'top' && <div className="mb-1">{adLabel}</div>}
      <div className="flex justify-center">{content}</div>
      {label === 'bottom' && <div className="mt-1">{adLabel}</div>}
    </div>
  )
}
