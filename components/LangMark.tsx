'use client'

import { useEffect } from 'react'

// Segna la lingua REALE della pagina sul documento. Serve dove l'URL non porta il
// prefisso di lingua né uno slug-rubrica riconoscibile: gli articoli (/news/…), la
// cui lingua è nota solo dal dato dell'articolo. L'header la rilegge da qui.
export default function LangMark({ lang }: { lang: string }) {
  useEffect(() => {
    try { document.documentElement.lang = lang } catch { /* ssr */ }
  }, [lang])
  return null
}
