import crypto from 'node:crypto'

// Testi italiani di un concorso che si traducono in de/fr/en, come oggetto piatto di stringhe:
//   titolo, sottotitolo, descrizione (HTML), seo_title, seo_description,
//   premio_<i>                     descrizione dell'i-esimo premio
//   q_<id>, q_<id>_o<i>            domanda del quiz e sue opzioni
//   s_<id>, s_<id>_o<i>, s_<id>_i  domanda del sondaggio, opzioni, introduzione
// Le opzioni tradotte servono solo a mostrarle: al server il modulo manda sempre il testo italiano
// (risposte giuste e statistiche restano quelle del gestionale).
// La traduzione salvata vale finche' l'impronta di questi testi resta la stessa.
// La usano lib/concorsi-lingua.ts (build) e scripts/traduci-concorsi.mjs.
export function campiConcorso(c) {
  const out = {}
  const metti = (k, v) => { if (typeof v === 'string' && v.trim()) out[k] = v.trim() }
  metti('titolo', c.titolo)
  metti('sottotitolo', c.sottotitolo)
  metti('descrizione', c.descrizione)
  metti('seo_title', c.seo_title)
  metti('seo_description', c.seo_description)
  ;(Array.isArray(c.premi) ? c.premi : []).forEach((p, i) => metti(`premio_${i}`, p && p.descrizione))
  for (const d of Array.isArray(c.domande) ? c.domande : []) {
    if (!d || !d.id) continue
    metti(`q_${d.id}`, d.testo)
    ;(d.opzioni || []).forEach((o, i) => metti(`q_${d.id}_o${i}`, o))
  }
  for (const d of Array.isArray(c.sondaggio) ? c.sondaggio : []) {
    if (!d || !d.id) continue
    metti(`s_${d.id}`, d.testo)
    metti(`s_${d.id}_i`, d.introduzione)
    ;(d.opzioni || []).forEach((o, i) => metti(`s_${d.id}_o${i}`, o))
  }
  return out
}

export function improntaConcorso(c) {
  const campi = campiConcorso(c)
  const ordinati = Object.keys(campi).sort().map(k => [k, campi[k]])
  return crypto.createHash('sha1').update(JSON.stringify(ordinati)).digest('hex').slice(0, 16)
}
