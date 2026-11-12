// Da dove arriva chi si iscrive (12.11.2026): '<motivo>:<percorso>', per esempio 'commento:/news/xyz'.
// Il gestionale lo salva sull'account (commenti_utenti.origine) o sull'iscritto alla newsletter
// (tag pagina: in membri) e lo conta in /admin/statistiche. In più va a GA4 come evento «iscrizione»
// (solo se il lettore ha accettato le statistiche: senza gtag non parte niente).
export function origineIscrizione(motivo: string): string {
  let p = '/'
  try { p = window.location.pathname || '/' } catch { /* ssr */ }
  return `${motivo}:${p.replace(/[^A-Za-z0-9\-._~/%]/g, '').slice(0, 200) || '/'}`
}

export function tracciaIscrizione(tipo: 'account' | 'newsletter', motivo: string, metodo = 'email') {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void }
    w.gtag?.('event', 'iscrizione', { tipo, motivo, metodo, pagina: window.location.pathname })
  } catch { /* gtag non disponibile */ }
}
