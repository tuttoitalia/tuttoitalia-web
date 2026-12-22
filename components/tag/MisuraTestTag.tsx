'use client'
// Misura della prova a metà sulle pagine argomento (lib/test-tag.ts): una «vista» per pagina e
// sessione, un «clic» quando da qui si apre un articolo. Niente cookie né dati personali: solo
// slug, variante e lingua. Il gestionale li somma in /admin/sito/tag/test.
import { useEffect } from 'react'
import { eRobot } from '@/lib/robot'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

function manda(dati: Record<string, string>) {
  if (eRobot()) return
  const corpo = JSON.stringify(dati)
  try {
    // text/plain: niente richiesta preliminare CORS, parte anche mentre la pagina si chiude
    if (navigator.sendBeacon?.(`${ADMIN}/api/pubblico/test-tag`, new Blob([corpo], { type: 'text/plain' }))) return
  } catch { /* */ }
  fetch(`${ADMIN}/api/pubblico/test-tag`, { method: 'POST', body: corpo, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
}

export default function MisuraTestTag({ slug, variante, lang }: { slug: string; variante: 'B' | 'C'; lang: string }) {
  useEffect(() => {
    const chiave = `tt-vista:${slug}`
    let vista = false
    try { vista = sessionStorage.getItem(chiave) === '1'; sessionStorage.setItem(chiave, '1') } catch { /* */ }
    if (!vista) manda({ s: slug, v: variante, e: 'vista', l: lang })

    // clic e clic con la rotella (nuova scheda) sugli articoli dentro le zone della prova
    const clic = (ev: Event) => {
      const a = (ev.target as Element | null)?.closest?.('a[href^="/news/"]')
      if (a && a.closest('[data-test-tag]')) manda({ s: slug, v: variante, e: 'clic', l: lang })
    }
    document.addEventListener('click', clic)
    document.addEventListener('auxclick', clic)
    return () => { document.removeEventListener('click', clic); document.removeEventListener('auxclick', clic) }
  }, [slug, variante, lang])
  return null
}
