'use client'

import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { BANNER_SEGNAPOSTO } from '@/lib/banner-placeholder'

const LABEL: Record<string, string> = { it: 'Pubblicità', de: 'Werbung', fr: 'Publicité', en: 'Advertising' }

// Background banner (wallpaper) a tutta larghezza che si RIVELA scorrendo:
// l'immagine è fissa (parallasse, sm:bg-fixed) mentre il contenuto sopra e sotto
// scorre; su mobile bg-fixed è instabile → scorre normale. Il creativo arriva dal
// pool "background" (deterministico per slot); in futuro può venire dall'ad-server
// come gli altri spazi. Va messo a livello full-width tra due sezioni.
export default function BackgroundBanner({ slot }: { slot: string }) {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const pool = BANNER_SEGNAPOSTO.background || []
  if (!pool.length) return null
  const img = pool[Math.abs([...slot].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % pool.length]
  return (
    <section className="w-full my-12">
      <div className="ad-label mb-2">{LABEL[lang] || LABEL.it}</div>
      <div
        className="w-full h-[56vh] min-h-[320px] max-h-[660px] bg-center bg-cover sm:bg-fixed"
        style={{ backgroundImage: `url("${img}")` }}
        role="img"
        aria-label={LABEL[lang] || LABEL.it}
      />
    </section>
  )
}
