// Il gettone del quiz superato vale 30 minuti (QUIZ_TOKEN_MINUTI): se chi l'ha ottenuto ricarica la pagina prima di
// aver finito il modulo non deve rifare il quiz. Si tiene in sessionStorage (solo questa scheda, sparisce chiudendola),
// legato all'email dell'account e al concorso: il server controlla comunque il gettone (firma, membro, concorso,
// scadenza), questa e' solo una comodita'. Ogni accesso al browser e' protetto: in una finestra privata o con i dati
// bloccati sessionStorage puo' lanciare, e la pagina deve funzionare lo stesso (si rifa' il quiz).

export type QuizSuperato = {
  token: string
  /** ISO: fino a quando il gettone vale */
  scade: string
}

const chiave = (slug: string) => `conc-quiz:${slug}`
/** Margine: un gettone che scade fra meno di un minuto non si riusa (il tempo di compilare il modulo non basterebbe). */
const MARGINE_MS = 60_000

export function salvaQuizSuperato(slug: string, email: string, q: QuizSuperato): void {
  try { sessionStorage.setItem(chiave(slug), JSON.stringify({ ...q, email })) } catch { /* senza memoria si rifa' il quiz */ }
}

export function leggiQuizSuperato(slug: string, email: string, adesso: Date = new Date()): QuizSuperato | null {
  try {
    const raw = sessionStorage.getItem(chiave(slug))
    if (!raw) return null
    const o = JSON.parse(raw) as Partial<QuizSuperato> & { email?: unknown }
    if (!o || typeof o.token !== 'string' || !o.token || typeof o.scade !== 'string' || o.email !== email) return null
    if (!(Date.parse(o.scade) - adesso.getTime() > MARGINE_MS)) return null
    return { token: o.token, scade: o.scade }
  } catch { return null }
}

export function dimenticaQuizSuperato(slug: string): void {
  try { sessionStorage.removeItem(chiave(slug)) } catch { /* niente da togliere */ }
}
