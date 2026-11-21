'use client'
// Tendine native che non escono dal campo (Cirano, 21.11.2026).
// Il menu di un <select> è largo quanto la voce più lunga: in Chrome desktop esce dallo schermo.
// All'apertura (mousedown, focus, tastiera) accorciamo il testo delle voci alla larghezza della tendina
// con «…»; il testo intero resta nel title. Vale per tutte le tendine del sito.
import { useEffect } from 'react'

function accorcia(sel: HTMLSelectElement) {
  const largo = Math.max(sel.getBoundingClientRect().width, 160)
  const max = Math.max(18, Math.floor(largo / 7.2))
  for (const o of Array.from(sel.options)) {
    const pieno = o.dataset.pieno && o.textContent?.endsWith('…') ? o.dataset.pieno : (o.textContent ?? '')
    if (pieno.length > max) {
      o.dataset.pieno = pieno
      if (!o.title) o.title = pieno
      const nodo = o.firstChild
      const corto = pieno.slice(0, max - 1).trimEnd() + '…'
      if (nodo && nodo.nodeType === 3 && o.childNodes.length === 1) (nodo as Text).data = corto
      else o.textContent = corto
    }
  }
}

export default function TendineStrette() {
  useEffect(() => {
    const su = (e: Event) => { const t = e.target; if (t instanceof HTMLSelectElement) accorcia(t) }
    document.addEventListener('mousedown', su, true)
    document.addEventListener('focusin', su, true)
    document.addEventListener('touchstart', su, true)
    return () => {
      document.removeEventListener('mousedown', su, true)
      document.removeEventListener('focusin', su, true)
      document.removeEventListener('touchstart', su, true)
    }
  }, [])
  return null
}
