// Chiamate alle API pubbliche del gestionale (NEXT_PUBLIC_ADMIN_URL + /api/pubblico/concorsi/*), con il token
// del membro del sito. Una funzione sola per i POST (partecipa, quiz/verifica, quiz/esito): token nell'intestazione,
// limite di tempo, mai un'eccezione per una risposta HTTP di errore (il gestionale spiega l'errore nel corpo JSON).
// Gira solo nel browser (componenti client).
export const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

export type EsitoPost<T> = {
  /** risposta HTTP 2xx */
  ok: boolean
  /** corpo JSON, oppure null se non era JSON */
  dati: T | null
}

/**
 * POST JSON con `Authorization: Bearer <token>`. Se la rete cade o il tempo scade lancia l'eccezione (chi chiama
 * mostra "controlla la connessione"); una risposta con un codice di errore NON lancia: si legge `dati`.
 */
export async function postJson<T>(percorso: string, token: string, body: unknown, limiteMs = 25000): Promise<EsitoPost<T>> {
  const c = new AbortController()
  const timer = setTimeout(() => c.abort(), limiteMs)
  try {
    const r = await fetch(`${ADMIN}/api/pubblico/concorsi/${percorso}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      signal: c.signal,
    })
    const dati = await r.json().catch(() => null) as T | null
    return { ok: r.ok, dati }
  } finally {
    clearTimeout(timer)
  }
}
