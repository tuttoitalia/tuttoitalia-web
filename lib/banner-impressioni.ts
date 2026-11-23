// Impressioni dei banner a gruppi (23.11.2026): invece di una chiamata al gestionale per ogni banner
// visto, gli id si raccolgono e partono insieme dopo 2 secondi (o quando si lascia la pagina).
// Meno invocazioni Vercel: ogni chiamata conta, il piano gratuito ne concede 1 milione al mese.

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const MEDIA_AD = 'https://media.tuttoitalia.ch/ad'
let coda: string[] = []
let timer: ReturnType<typeof setTimeout> | null = null

function invia() {
  if (timer) { clearTimeout(timer); timer = null }
  if (!coda.length) return
  const ids = coda.splice(0, 30)
  // Dal 23.11.2026 su Hostpoint (media-hostpoint/ad/impressioni.php): il server le porta nel gestionale
  // una volta l'ora. Se il ricevitore non risponde si ripiega sul gestionale come prima.
  fetch(`${MEDIA_AD}/impressioni.php?ids=${ids.join(',')}`, { keepalive: true })
    .then(r => { if (!r.ok) throw new Error() })
    .catch(() => fetch(`${ADMIN}/api/pubblico/banner?action=impressioni&ids=${ids.join(',')}`, { keepalive: true }).catch(() => {}))
  if (coda.length) invia()
}

let ascolto = false
export function contaImpressione(id: string) {
  if (typeof window === 'undefined' || !id) return
  try { if ((window as any).__ANT) return } catch { /* niente */ } // visualizzazione per paese dal gestionale
  coda.push(id)
  if (!ascolto) {
    ascolto = true
    window.addEventListener('pagehide', invia)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') invia() })
  }
  if (!timer) timer = setTimeout(invia, 2000)
}
