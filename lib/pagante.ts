// Membership a pagamento attiva in questo browser: niente pubblicità e niente invito
// alla membership negli articoli (Cirano, 03.11.2026). Il sito è statico: lo stato arriva da
// /api/pubblico/community/membership?leggero=1 (AccountMenu, al massimo ogni 6 ore) e resta nel
// localStorage 'membro-pagante' = { fino, controllo }. Lo script nel <head> (lib/membro-head.ts)
// mette <html data-pagante> prima che la pagina si disegni; le regole sono in app/globals.css.
const CHIAVE = 'membro-pagante'
const OGNI_MS = 6 * 3600e3

type Stato = { fino: number; controllo: number }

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

/** Va riletto dal gestionale? (mai controllato o controllo più vecchio di 6 ore) */
export function daControllare(): boolean {
  const s = leggi()
  return !s || Date.now() - s.controllo > OGNI_MS
}

export function segnaPagante(attivo: boolean, fino?: string | null) {
  try {
    const d = document.documentElement
    if (attivo) {
      // senza scadenza (attivata a mano): vale fino al prossimo controllo, con margine
      const f = fino ? new Date(fino).getTime() : Date.now() + 7 * 864e5
      localStorage.setItem(CHIAVE, JSON.stringify({ fino: f, controllo: Date.now() }))
      d.setAttribute('data-pagante', '1')
    } else {
      localStorage.setItem(CHIAVE, JSON.stringify({ fino: 0, controllo: Date.now() }))
      d.removeAttribute('data-pagante')
    }
    window.dispatchEvent(new Event('membro-pagante'))
  } catch { /* storage non disponibile */ }
}

export function dimenticaPagante() {
  try { localStorage.removeItem(CHIAVE); document.documentElement.removeAttribute('data-pagante') } catch { /* ssr */ }
}
