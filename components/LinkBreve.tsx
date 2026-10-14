'use client'

import { useState } from 'react'

type Lang = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lang, { titolo: string; copia: string; copiato: string; aiuto: string }> = {
  it: { titolo: 'Link breve', copia: 'Copia', copiato: 'Copiato', aiuto: 'Copia il link breve' },
  de: { titolo: 'Kurzlink', copia: 'Kopieren', copiato: 'Kopiert', aiuto: 'Kurzlink kopieren' },
  fr: { titolo: 'Lien court', copia: 'Copier', copiato: 'Copié', aiuto: 'Copier le lien court' },
  en: { titolo: 'Short link', copia: 'Copy', copiato: 'Copied', aiuto: 'Copy the short link' },
}

// Link breve dell'articolo o dell'evento, visibile a tutti: comodo da mandare su WhatsApp.
export default function LinkBreve({ url, lang = 'it', className = '' }: { url: string; lang?: string; className?: string }) {
  const t = T[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]
  const [copiato, setCopiato] = useState(false)
  const testo = url.replace(/^https:\/\//, '')

  async function copia() {
    try { await navigator.clipboard.writeText(url) } catch { window.prompt(t.aiuto, url); return }
    setCopiato(true)
    setTimeout(() => setCopiato(false), 2000)
  }

  return (
    <div className={className}>
      <div className="meta-text mb-1.5">{t.titolo}</div>
      <div className="flex items-center gap-2 max-w-full">
        <span className="min-w-0 font-sans text-[14px] text-ink [overflow-wrap:anywhere] select-all">{testo}</span>
        <button type="button" onClick={copia} aria-label={t.aiuto} title={t.aiuto}
          className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-cooper font-semibold text-[13px] transition-colors ${copiato ? 'border-primary text-primary bg-primary/5' : 'border-line text-ink hover:border-primary hover:text-primary'}`}>
          {copiato ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
          )}
          {copiato ? t.copiato : t.copia}
        </button>
      </div>
    </div>
  )
}
