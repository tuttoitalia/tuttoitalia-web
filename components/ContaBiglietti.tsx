'use client'

import { useEffect } from 'react'
import { langFromPath } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Conta i clic sui link delle prevendite. Ogni bottone "Biglietti" porta gli attributi
// data-biglietti="<id evento>", data-link="1|2" e data-punto="<dove sta nella pagina>"
// (vedi attrBiglietti in lib/biglietti-click.ts); qui un solo ascoltatore per tutto il sito
// manda il clic al gestionale (/api/pubblico/biglietti-click), che lo mostra nella scheda
// evento in Andamento vendite. Lo stesso link cliccato di nuovo entro 10 secondi conta una volta.
export default function ContaBiglietti() {
  useEffect(() => {
    const ultimi = new Map<string, number>()
    const suClic = (ev: MouseEvent) => {
      if (ev.type === 'auxclick' && ev.button !== 1) return // solo la rotellina (nuova scheda)
      const a = (ev.target as Element | null)?.closest?.('a[data-biglietti]') as HTMLAnchorElement | null
      if (!a) return
      const evento = a.dataset.biglietti || ''
      const link = a.dataset.link === '2' ? 2 : 1
      const chiave = `${evento}:${link}`
      const ora = Date.now()
      if (ora - (ultimi.get(chiave) || 0) < 10_000) return
      ultimi.set(chiave, ora)
      const corpo = JSON.stringify({ evento, link, punto: a.dataset.punto || null, pagina: location.pathname, lingua: langFromPath(location.pathname) })
      const url = `${ADMIN}/api/pubblico/biglietti-click`
      try {
        if (navigator.sendBeacon?.(url, new Blob([corpo], { type: 'text/plain' }))) return
      } catch { /* si prova con fetch */ }
      fetch(url, { method: 'POST', body: corpo, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
    }
    document.addEventListener('click', suClic, true)
    document.addEventListener('auxclick', suClic, true)
    return () => {
      document.removeEventListener('click', suClic, true)
      document.removeEventListener('auxclick', suClic, true)
    }
  }, [])
  return null
}
