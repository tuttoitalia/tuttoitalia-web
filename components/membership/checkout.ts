// Avvio del pagamento della membership (Stripe Checkout o PayPal con metodo:'paypal', API in tuttoitalia-platform:
// /api/pubblico/community/membership). Chi non ha ancora un account si registra prima nel
// popup: la scelta resta in sessionStorage e il pagamento parte appena l'accesso è fatto.
import { api, apriAccesso } from '@/lib/community'
import { leggiMembro } from '@/lib/membro'
import type { Lang } from '@/lib/i18n'
import type { Periodo } from './testi'

export type Scelta = { azione: 'checkout' | 'regalo'; piano?: string; periodo?: Periodo; metodo?: 'paypal'; recesso?: boolean }
const CHIAVE = 'membership-scelta'

/** Ritorna un messaggio d'errore oppure '' (pagina di pagamento aperta o popup di accesso). */
export async function paga(s: Scelta, lang: Lang): Promise<string> {
  if (!leggiMembro()) {
    try { sessionStorage.setItem(CHIAVE, JSON.stringify(s)) } catch { /* storage */ }
    apriAccesso('registra', { tipo: 'servizio', s: 'membership' })
    return ''
  }
  const r = await api('membership', { method: 'POST', body: JSON.stringify({ ...s, lang }) }).catch(() => null)
  if (r?.ok && r.dati?.url) { window.location.href = r.dati.url; return '' }
  return r?.dati?.error || 'Errore'
}

/** Scelta lasciata prima di registrarsi (una volta sola). */
export function sceltaInSospeso(): Scelta | null {
  try {
    const v = sessionStorage.getItem(CHIAVE)
    sessionStorage.removeItem(CHIAVE)
    return v ? JSON.parse(v) : null
  } catch { return null }
}
