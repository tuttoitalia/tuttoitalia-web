// Competenze di un autore (knowsAbout nei dati strutturati Person): le rubriche in cui
// scrive di piu', ricavate dagli articoli originali italiani. Un dato vero, non dichiarato:
// chi ha firmato 40 articoli di cinema ne sa di cinema. Google e i motori AI lo usano per
// l'autorevolezza (E-E-A-T).
import { articoliByAutore } from './content'

const MINIMO = 3   // sotto i 3 articoli una rubrica non e' una competenza

const cache = new Map<string, string[]>()

export function competenzeAutore(slug: string): string[] {
  if (cache.has(slug)) return cache.get(slug)!
  const tutti = articoliByAutore(slug)
  const it = tutti.filter(a => a.lang === 'it')
  const conta = new Map<string, number>()
  for (const a of it.length ? it : tutti) {
    const r = (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
    if (r) conta.set(r, (conta.get(r) || 0) + 1)
  }
  const out = [...conta.entries()].filter(([, n]) => n >= MINIMO).sort((p, q) => q[1] - p[1]).slice(0, 5).map(([r]) => r)
  cache.set(slug, out)
  return out
}
