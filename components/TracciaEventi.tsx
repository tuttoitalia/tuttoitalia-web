'use client'

import { useEffect } from 'react'
import { langFromPath } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Mappa dei clic e delle ricerche nel calendario eventi (/eventi, /de/eventi...) e nelle schede
// evento. Un solo ascoltatore per tutto il sito, attivo solo su quelle pagine: ogni clic su un
// bottone o un link manda al gestionale (/api/pubblico/eventi-interazioni) il nome del bottone,
// dove porta, l'evento (data-evento-id della card o data-evento-pagina della scheda) e la zona
// della pagina. La barra di ricerca (campi con data-traccia-ricerca) manda la parola cercata
// quando il lettore smette di scrivere. Riepilogo nel gestionale: Eventi > Clic e ricerche.

const PAGINE = /^(\/(de|fr|en))?\/eventi(\/|$)/
const CLICCABILI = 'a,button,[role=button],[role=menuitem],[role=tab],summary,label,select'

function manda(dati: Record<string, unknown>) {
  const corpo = JSON.stringify({ ...dati, pagina: location.pathname, lingua: langFromPath(location.pathname) })
  const url = `${ADMIN}/api/pubblico/eventi-interazioni`
  try {
    if (navigator.sendBeacon?.(url, new Blob([corpo], { type: 'text/plain' }))) return
  } catch { /* si prova con fetch */ }
  fetch(url, { method: 'POST', body: corpo, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
}

const pulito = (s: string | null | undefined) => (s || '').replace(/\s+/g, ' ').trim()

// Nome del bottone come lo vede il lettore: data-traccia, poi aria-label, title, testo, alt dell'immagine
function etichettaDi(el: HTMLElement): string {
  return pulito(el.dataset.traccia) || pulito(el.getAttribute('aria-label')) || pulito(el.getAttribute('title'))
    || pulito(el.innerText).slice(0, 80) || pulito(el.querySelector('img')?.getAttribute('alt')) || el.tagName.toLowerCase()
}

// Dove porta un link: il percorso se resta su tuttoitalia.ch, altrimenti il dominio (prevendita, WhatsApp...)
function destinazioneDi(el: HTMLElement): string | null {
  if (!(el instanceof HTMLAnchorElement) || !el.getAttribute('href')) return null
  const h = el.getAttribute('href') || ''
  if (h.startsWith('mailto:')) return 'email'
  if (h.startsWith('#')) return h
  try {
    const u = new URL(el.href)
    return /(^|\.)tuttoitalia\.ch$/i.test(u.hostname) ? u.pathname : u.hostname.replace(/^www\./, '')
  } catch { return null }
}

function eventoDi(el: HTMLElement): string | null {
  const card = el.closest('[data-evento-id]') as HTMLElement | null
  if (card?.dataset.eventoId) return card.dataset.eventoId
  const bigl = el.closest('[data-biglietti]') as HTMLElement | null
  if (bigl?.dataset.biglietti) return bigl.dataset.biglietti
  return (document.querySelector('[data-evento-pagina]') as HTMLElement | null)?.dataset.eventoPagina || null
}

// Zona della pagina: l'elemento con id piu' vicino (es. ev-cta), saltando gli id interni di React
function zonaDi(el: HTMLElement): string | null {
  let n: HTMLElement | null = el
  while (n && n !== document.body) {
    if (n.id && !n.id.startsWith(':') && !/^radix|^headlessui/.test(n.id)) return n.id
    n = n.parentElement
  }
  return null
}

export default function TracciaEventi() {
  useEffect(() => {
    const ultimi = new Map<string, number>()
    const suClic = (ev: MouseEvent) => {
      if (!PAGINE.test(location.pathname)) return
      if (ev.type === 'auxclick' && ev.button !== 1) return // solo la rotellina (nuova scheda)
      // il clic dentro un campo (es. la barra di ricerca) non e' un bottone
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return
      const el = (ev.target as Element | null)?.closest?.(CLICCABILI) as HTMLElement | null
      if (!el || el.closest('[data-traccia-no]')) return
      const etichetta = etichettaDi(el)
      const evento = eventoDi(el)
      // un'etichetta col suo campo (clic sul label + clic sull'input) o un doppio clic contano una volta
      const chiave = `${etichetta}|${evento}`
      const ora = Date.now()
      if (ora - (ultimi.get(chiave) || 0) < 1500) return
      ultimi.set(chiave, ora)
      manda({ tipo: 'clic', etichetta, destinazione: destinazioneDi(el), evento, zona: zonaDi(el) })
    }

    // Ricerca: si manda la parola quando il lettore smette di scrivere (1,5 s), preme Invio o esce dal campo
    let timer: ReturnType<typeof setTimeout> | null = null
    let ultimaRicerca = ''
    const mandaRicerca = (campo: HTMLInputElement) => {
      if (timer) { clearTimeout(timer); timer = null }
      const q = pulito(campo.value)
      if (q.length < 2 || q.toLowerCase() === ultimaRicerca) return
      ultimaRicerca = q.toLowerCase()
      manda({ tipo: 'ricerca', etichetta: q.slice(0, 120), zona: zonaDi(campo) })
    }
    const campoRicerca = (t: EventTarget | null) =>
      t instanceof HTMLInputElement && t.hasAttribute('data-traccia-ricerca') && PAGINE.test(location.pathname) ? t : null
    const suScrive = (ev: Event) => {
      const c = campoRicerca(ev.target); if (!c) return
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => mandaRicerca(c), 1500)
    }
    const suInvio = (ev: KeyboardEvent) => { const c = campoRicerca(ev.target); if (c && ev.key === 'Enter') mandaRicerca(c) }
    const suEsce = (ev: FocusEvent) => { const c = campoRicerca(ev.target); if (c) mandaRicerca(c) }

    document.addEventListener('click', suClic, true)
    document.addEventListener('auxclick', suClic, true)
    document.addEventListener('input', suScrive, true)
    document.addEventListener('keydown', suInvio, true)
    document.addEventListener('focusout', suEsce, true)
    return () => {
      if (timer) clearTimeout(timer)
      document.removeEventListener('click', suClic, true)
      document.removeEventListener('auxclick', suClic, true)
      document.removeEventListener('input', suScrive, true)
      document.removeEventListener('keydown', suInvio, true)
      document.removeEventListener('focusout', suEsce, true)
    }
  }, [])
  return null
}
