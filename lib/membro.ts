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

// <html data-membro> e variabili CSS del segnaposto in testata (lib/membro-head.ts): all'uscita vanno
// tolti, altrimenti il bottone «Accedi» resterebbe nascosto fino al prossimo caricamento.
function segnaHtml(m: Membro) {
  try {
    const d = document.documentElement
    if (!m) {
      d.removeAttribute('data-membro'); ['--membro-nome', '--membro-iniziali', '--membro-foto'].forEach(v => d.style.removeProperty(v))
      // uscendo si perde anche la membership a pagamento di questo browser (lib/pagante.ts)
      d.removeAttribute('data-pagante'); try { localStorage.removeItem('membro-pagante') } catch { /* storage */ }
      return
    }
    const n = m.nome.replace(/["\\\n]/g, '').trim()
    d.setAttribute('data-membro', '1')
    d.style.setProperty('--membro-nome', `"${n.split(/\s+/)[0] || n}"`)
    d.style.setProperty('--membro-iniziali', `"${n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x.charAt(0).toUpperCase()).join('') || '?'}"`)
  } catch { /* ssr */ }
}

export function salvaMembro(m: Membro) {
  segnaHtml(m)
  try {
    if (m) localStorage.setItem('membro', JSON.stringify(m))
    else localStorage.removeItem('membro')
  } catch { /* storage non disponibile */ }
  try { window.dispatchEvent(new Event('membro')) } catch { /* ssr */ }
}
