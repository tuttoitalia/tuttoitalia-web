'use client'

import { useState } from 'react'

type Lang = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lang, { titolo: string; copia: string; copiato: string; aiuto: string }> = {
  it: { titolo: 'Link breve', copia: 'Copia', copiato: 'Link copiato', aiuto: 'Clicca per copiare il link breve' },
  de: { titolo: 'Kurzlink', copia: 'Kopieren', copiato: 'Link kopiert', aiuto: 'Klicken, um den Kurzlink zu kopieren' },
  fr: { titolo: 'Lien court', copia: 'Copier', copiato: 'Lien copié', aiuto: 'Cliquez pour copier le lien court' },
  en: { titolo: 'Short link', copia: 'Copy', copiato: 'Link copied', aiuto: 'Click to copy the short link' },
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

  // Tutto il blocco e' il bottone: un clic copia il link. Il link sta per esteso su una riga
  // anche nella colonna stretta dell'articolo (circa 170 px); va a capo solo un nome
  // personalizzato piu' lungo della colonna.
  return (
    <button type="button" onClick={copia} title={t.aiuto} aria-label={`${t.aiuto}: ${testo}`}
      className={`group block w-fit max-w-full text-left ${className}`}>
      <span className={`meta-text flex items-center gap-1.5 mb-1 ${copiato ? 'text-primary' : ''}`} aria-live="polite">
        {copiato ? t.copiato : t.titolo}
        {copiato ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="group-hover:text-primary"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
        )}
      </span>
      <span className={`block font-sans font-medium text-[13px] leading-5 [overflow-wrap:anywhere] underline decoration-1 underline-offset-[3px] transition-colors ${copiato ? 'text-primary decoration-primary' : 'text-ink decoration-line group-hover:text-primary group-hover:decoration-primary'}`}>
        {testo}
      </span>
    </button>
  )
}
