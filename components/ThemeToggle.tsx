'use client'

import { useEffect, useState } from 'react'

// Bottone giorno/notte: sole quando sei in scuro (clic = chiaro), luna quando sei
// in chiaro (clic = scuro). Salva la scelta in localStorage ('tema'); lo script
// pre-paint in layout la riapplica al caricamento senza flash.
export default function ThemeToggle() {
  const [dark, setDark] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    const attr = document.documentElement.getAttribute('data-theme')
    const isDark = attr ? attr === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    setDark(isDark)
    setPronto(true)
  }, [])

  const toggle = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try { localStorage.setItem('tema', next) } catch { /* private mode */ }
    setDark(!dark)
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
      title={dark ? 'Tema chiaro' : 'Tema scuro'}
      className="p-2 -m-1 text-ink hover:text-primary transition-colors"
    >
      {/* prima dell'idratazione mostra la luna (default chiaro) per non “saltare” */}
      {pronto && dark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  )
}
