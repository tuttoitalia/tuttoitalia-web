'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { langFromPath, type Lang } from '@/lib/i18n'

// Lingua EFFETTIVA della pagina, per header e footer:
// - home /de·/fr·/en e rubriche (slug) → da langFromPath (URL);
// - articoli /news/… → dal documento (lo scrive <LangMark> con la lingua vera).
export function usePageLang(): Lang {
  const pathname = usePathname()
  const [docLang, setDocLang] = useState<Lang | null>(null)
  useEffect(() => {
    const leggi = () => { const l = document.documentElement.lang; if (l === 'it' || l === 'de' || l === 'fr' || l === 'en') setDocLang(l as Lang) }
    leggi()
    const obs = new MutationObserver(leggi)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
    return () => obs.disconnect()
  }, [pathname])
  const base = langFromPath(pathname || '/')
  return (pathname || '').startsWith('/news/') && docLang ? docLang : base
}
