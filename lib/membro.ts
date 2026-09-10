// Stato "membro del sito" condiviso tra header (AccountMenu) e commenti.
// Vive nel localStorage del browser; salvare/uscire emette un evento 'membro'
// così tutti i componenti nella stessa scheda si aggiornano subito.
export type Membro = { token: string; nome: string } | null

export function leggiMembro(): Membro {
  try {
    const v = localStorage.getItem('membro')
    if (!v) return null
    const m = JSON.parse(v)
    return m && m.token ? { token: m.token, nome: m.nome || '' } : null
  } catch { return null }
}

export function salvaMembro(m: Membro) {
  try {
    if (m) localStorage.setItem('membro', JSON.stringify(m))
    else localStorage.removeItem('membro')
  } catch { /* storage non disponibile */ }
  try { window.dispatchEvent(new Event('membro')) } catch { /* ssr */ }
}
