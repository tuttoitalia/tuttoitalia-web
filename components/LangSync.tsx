'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'

// Il root layout è unico (static export), quindi <html lang> nasce sempre "it".
// Qui allineiamo l'attributo lang del documento alla lingua della pagina, così
// gli screen reader pronunciano correttamente le pagine DE/FR/EN.
export default function LangSync() {
  const pathname = usePathname()
  useEffect(() => {
    const p = pathname || '/'
    // Gli articoli (/news/…) hanno la lingua nel dato, non nell'URL: la segna
    // <LangMark> con la lingua vera. Qui non tocchiamo, per non sovrascriverla con "it".
    if (p.startsWith('/news/')) return
    document.documentElement.lang = langFromPath(p)
  }, [pathname])
  return null
}
