// Membership a pagamento attiva in questo browser: niente pubblicità e niente invito
// alla membership negli articoli (Cirano, 03.11.2026). Il sito è statico: lo stato arriva da
// /api/pubblico/community/membership?leggero=1 (AccountMenu, al massimo ogni 10 minuti) e resta nel
// localStorage 'membro-pagante' = { fino, controllo, pub }. Lo script nel <head> (lib/membro-head.ts)
// mette <html data-pagante> prima che la pagina si disegni; le regole sono in app/globals.css.
// pub = la redazione ha spuntato «Vede la pubblicità» per questo account (gestionale, Membri del
// sito, 16.11.2026): resta membro pagante ma i banner escono. data-pagante vale allora "pub" e non "1".
import { useEffect, useState } from 'react'

const CHIAVE = 'membro-pagante'
// 10 minuti e non 6 ore (16.11.2026): la spunta «Vede la pubblicità» del gestionale deve arrivare presto
const OGNI_MS = 10 * 60e3

type Stato = { fino: number; controllo: number; pub?: boolean }

function leggi(): Stato | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE) || 'null')
    return s && typeof s.fino === 'number' ? s : null
  } catch { return null }
}

export function ePagante(): boolean {
  const s = leggi()
  return !!s && s.fino > Date.now()
}

/** Pagine senza pubblicità (Cirano, 18.11.2026): chi sta diventando membro non va distratto. */
export function paginaSenzaPubblicita(pathname: string | null | undefined): boolean {
  return /^(\/(de|fr|en))?\/(attiva-account|reset-password)\/?$/.test(pathname || '')
}

/** Membro pagante che naviga senza pubblicità (il caso normale; false se la redazione gliela lascia). */
export function senzaPubblicita(): boolean {
  if (typeof window !== 'undefined' && paginaSenzaPubblicita(window.location.pathname)) return true
  const s = leggi()
  return !!s && s.fino > Date.now() && !s.pub
}

/** Cambia quando il gestionale aggiorna lo stato in questa pagina: gli spazi banner lo mettono tra le
 *  dipendenze e ricaricano subito, senza aspettare la pagina successiva. */
export function useCambioPagante(): number {
  const [n, setN] = useState(0)
  useEffect(() => {
    const su = () => setN(x => x + 1)
    window.addEventListener('membro-pagante', su)
    return () => window.removeEventListener('membro-pagante', su)
  }, [])
  return n
}

/** Va riletto dal gestionale? (mai controllato o controllo più vecchio di 10 minuti, o stato salvato prima della spunta pubblicità) */
export function daControllare(): boolean {
  const s = leggi()
  return !s || typeof s.pub !== 'boolean' || Date.now() - s.controllo > OGNI_MS
}

export function segnaPagante(attivo: boolean, fino?: string | null, pubblicita?: boolean) {
  try {
    const d = document.documentElement
    if (attivo) {
      // senza scadenza (attivata a mano): vale fino al prossimo controllo, con margine
      const f = fino ? new Date(fino).getTime() : Date.now() + 7 * 864e5
      localStorage.setItem(CHIAVE, JSON.stringify({ fino: f, controllo: Date.now(), pub: !!pubblicita }))
      d.setAttribute('data-pagante', pubblicita ? 'pub' : '1')
    } else {
      localStorage.setItem(CHIAVE, JSON.stringify({ fino: 0, controllo: Date.now(), pub: false }))
      d.removeAttribute('data-pagante')
    }
    window.dispatchEvent(new Event('membro-pagante'))
  } catch { /* storage non disponibile */ }
}

export function dimenticaPagante() {
  try { localStorage.removeItem(CHIAVE); document.documentElement.removeAttribute('data-pagante') } catch { /* ssr */ }
}
