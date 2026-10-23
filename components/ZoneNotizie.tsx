'use client'

// Notizie locali («Solo per una zona» nel gestionale, 23.10.2026): le loro card in prima pagina,
// nelle rubriche e negli elenchi si vedono solo a chi abita o si trova nei comuni scelti.
// public/zone-notizie.json (scritto dal sync) dice quali notizie hanno una zona; il comune del lettore
// lo dice my.tuttoitalia.ch/api/pubblico/zona (residenza del membro, posizione scelta, connessione).
// La pagina dell'articolo resta aperta a tutti: si nascondono solo le card che portano lì.
import { useEffect } from 'react'
import { posizioneBanner } from '@/lib/residenza'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const RE_NEWS = /^\/(?:(?:de|fr|en)\/)?news\/([^/?#]+)\/?$/
const STOP = new Set(['BODY', 'MAIN', 'SECTION', 'ASIDE', 'HEADER', 'NAV', 'FOOTER', 'UL', 'OL'])

function slugDi(a: HTMLAnchorElement): string | null {
  try {
    const u = new URL(a.href, location.href)
    if (u.host !== location.host) return null
    return decodeURIComponent(u.pathname.match(RE_NEWS)?.[1] || '') || null
  } catch { return null }
}

// La card intera: si sale finché il contenitore porta solo a questa notizia (immagine, titolo,
// rubrica) e non è una sezione o una griglia con altre notizie.
function cardDi(a: HTMLAnchorElement, slug: string): HTMLElement {
  let el: HTMLElement = a
  for (let p = a.parentElement; p && !STOP.has(p.tagName) && !p.querySelector('.bt-heading'); p = p.parentElement) {
    const altri = [...p.querySelectorAll<HTMLAnchorElement>('a[href]')].some(x => { const s = slugDi(x); return s !== null && s !== slug })
    if (altri) break
    el = p
    if (p.tagName === 'ARTICLE' || p.tagName === 'LI') break
  }
  return el
}

export default function ZoneNotizie() {
  useEffect(() => {
    let vivo = true
    let osserva: MutationObserver | null = null
    ;(async () => {
      const zone: Record<string, number[]> = await fetch('/zone-notizie.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
      if (!vivo || !Object.keys(zone).length) return
      const { comuni = [] }: { comuni?: number[] } = await fetch(`${ADMIN}/api/pubblico/zona?v=1${posizioneBanner()}`).then(r => r.ok ? r.json() : {}).catch(() => ({}))
      if (!vivo) return
      const qui = new Set(comuni)
      const fuori = new Set(Object.keys(zone).filter(s => !zone[s].some(c => qui.has(c))))
      if (!fuori.size) return
      const applica = () => {
        document.querySelectorAll<HTMLAnchorElement>('a[href*="/news/"]').forEach(a => {
          if (a.closest('header, nav, footer, [data-no-zona]')) return
          const s = slugDi(a)
          if (s && fuori.has(s)) cardDi(a, s).style.display = 'none'
        })
      }
      applica()
      // elenchi caricati dopo (Dalla tua regione, Carica altre notizie)
      let t: ReturnType<typeof setTimeout> | null = null
      osserva = new MutationObserver(() => { if (t) clearTimeout(t); t = setTimeout(applica, 150) })
      osserva.observe(document.body, { childList: true, subtree: true })
    })()
    return () => { vivo = false; osserva?.disconnect() }
  }, [])
  return null
}
