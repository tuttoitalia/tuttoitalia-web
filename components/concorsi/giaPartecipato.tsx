'use client'

// «Hai già partecipato» (Cirano, 23.10.2026): chi ha gia' partecipato a un concorso non vede piu' il pulsante
// Partecipa ma un'etichetta grigia. Lo sa il modulo (stato del gestionale con il token, o invio appena riuscito):
// lo segnala qui con un evento, e la scelta resta nella sessione del browser per il ricaricamento della pagina.
import { useEffect, useState } from 'react'

const EVENTO = 'concorso-partecipato'
const chiave = (slug: string) => `conc-partecipato:${slug}`

export function segnaPartecipato(slug: string, si = true) {
  try { if (si) sessionStorage.setItem(chiave(slug), '1'); else sessionStorage.removeItem(chiave(slug)) } catch { /* modalita' privata */ }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { slug, si } }))
}

export function useGiaPartecipato(slug: string): boolean {
  const [si, setSi] = useState(false)
  useEffect(() => {
    try { setSi(sessionStorage.getItem(chiave(slug)) === '1') } catch { /* */ }
    const f = (e: Event) => { const d = (e as CustomEvent).detail; if (d?.slug === slug) setSi(!!d.si) }
    window.addEventListener(EVENTO, f)
    return () => window.removeEventListener(EVENTO, f)
  }, [slug])
  return si
}

/** Contenuto da nascondere a chi ha gia' partecipato (i tre passi di «Come partecipare»). */
export function SeNonPartecipato({ slug, children }: { slug: string; children: React.ReactNode }) {
  return useGiaPartecipato(slug) ? null : children
}
