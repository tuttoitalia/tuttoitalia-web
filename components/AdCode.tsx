'use client'

import { useEffect, useRef } from 'react'

// Rende ed ESEGUE uno snippet pubblicitario esterno (Google Ads/AdSense,
// TradeDoubler, Google Ad Manager, reti affiliate, ecc.). Serve perché
// dangerouslySetInnerHTML NON esegue i tag <script>: qui li ricreo a mano.
// Lo snippet arriva dall'ad-server (gestionale) come campo "codice" dello slot,
// così il tipo di rete si decide dal pannello senza toccare il sito.
export default function AdCode({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !html) return
    el.innerHTML = html
    // Riesegue gli script inline/esterni presenti nello snippet.
    el.querySelectorAll('script').forEach(old => {
      const s = document.createElement('script')
      for (const a of Array.from(old.attributes)) s.setAttribute(a.name, a.value)
      s.text = old.textContent || ''
      old.parentNode?.replaceChild(s, old)
    })
    // AdSense: se lo snippet contiene un <ins class="adsbygoogle">, avvia il fill.
    if (el.querySelector('ins.adsbygoogle')) {
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] }
        ;(w.adsbygoogle = w.adsbygoogle || []).push({})
      } catch { /* AdSense non caricato: ignora */ }
    }
    return () => { el.innerHTML = '' }
  }, [html])

  return <div ref={ref} className="w-full flex justify-center" />
}
