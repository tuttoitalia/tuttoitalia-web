import crypto from 'node:crypto'

// Testi di un'offerta di lavoro che si traducono nelle altre lingue del sito (titolo e
// descrizione, la descrizione col suo markdown semplice: righe «**Titolo:**» e «- voce»).
// Nome dell'azienda, località, cantone e tutti gli altri campi restano come sono.
// La traduzione salvata vale solo finche' l'impronta e' la stessa: se l'azienda o la
// redazione correggono il testo in gestionale, la traduzione vecchia non si mostra piu'
// (resta l'originale) finche' non si rifa'. Nell'impronta entra anche la lingua
// dell'offerta: cambiata la lingua, cambiano le lingue da tradurre.
// La usano lib/lavoro-dati.ts (build) e scripts/traduci-lavoro.mjs.
export const CAMPI_LAVORO = ['titolo', 'descrizione']

export function linguaOfferta(o) {
  return o && (o.lang === 'de' || o.lang === 'fr' || o.lang === 'en') ? o.lang : 'it'
}

export function campiOfferta(o) {
  const out = {}
  for (const k of CAMPI_LAVORO) if (typeof o?.[k] === 'string' && o[k].trim()) out[k] = o[k].trim()
  return out
}

export function improntaOfferta(o) {
  const campi = campiOfferta(o)
  return crypto.createHash('sha1').update(JSON.stringify([linguaOfferta(o), campi.titolo || '', campi.descrizione || ''])).digest('hex').slice(0, 16)
}
