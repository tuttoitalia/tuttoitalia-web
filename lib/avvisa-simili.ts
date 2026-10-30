// "Vuoi essere avvisato quando pubblicheremo articoli simili?" (components/AvvisaSimili.tsx).
// Chi non ha l'account tocca il flag, si registra o accede, e deve ritrovarsi sull'articolo con
// l'avviso gia' attivo. La richiesta resta nel localStorage (non nel sessionStorage: il link per
// impostare la password arriva via email e si apre in un'altra scheda) con l'indirizzo
// dell'articolo; dopo un'ora scade.
export type Argomento = { slug: string; nome: string }
export type AvvisoInAttesa = { slug: string; url: string; lang: string; argomenti: Argomento[]; at: number }

const CHIAVE = 'avvisa-simili-dopo-accesso'
const VALIDITA_MS = 60 * 60 * 1000

export function salvaInAttesa(v: Omit<AvvisoInAttesa, 'at'>) {
  try { localStorage.setItem(CHIAVE, JSON.stringify({ ...v, at: Date.now() })) } catch { /* storage non disponibile */ }
}

export function leggiInAttesa(): AvvisoInAttesa | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) || 'null')
    if (!v || typeof v.slug !== 'string' || !Array.isArray(v.argomenti) || Date.now() - v.at > VALIDITA_MS) return null
    return v
  } catch { return null }
}

export function togliInAttesa() {
  try { localStorage.removeItem(CHIAVE) } catch { /* storage non disponibile */ }
}
