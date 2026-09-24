'use client'

import { useEffect } from 'react'

// Segna la lingua REALE della pagina sul documento. Serve dove l'URL non porta il
// prefisso di lingua né uno slug-rubrica riconoscibile: gli articoli (/news/…), la
// cui lingua è nota solo dal dato dell'articolo. L'header la rilegge da qui.
export default function LangMark({ lang, traduzioni }: { lang: string; traduzioni?: Record<string, string> | null }) {
  useEffect(() => {
    try { document.documentElement.lang = lang } catch { /* ssr */ }
  }, [lang])

  // Le altre lingue di QUESTO articolo, appese al documento: il selettore di
  // lingua le legge da qui e porta allo stesso articolo invece che alla home.
  // (la mappa completa e' grande: tenerla nel pacchetto del browser sarebbe
  // uno spreco su ogni pagina)
  useEffect(() => {
    try {
      const el = document.documentElement
      if (traduzioni && Object.keys(traduzioni).length) el.dataset.traduzioni = JSON.stringify(traduzioni)
      else delete el.dataset.traduzioni
    } catch { /* ssr */ }
    return () => { try { delete document.documentElement.dataset.traduzioni } catch { /* ssr */ } }
  }, [traduzioni])

  return null
}
