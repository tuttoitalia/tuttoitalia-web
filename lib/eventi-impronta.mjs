import crypto from 'node:crypto'

// Impronta dei testi italiani di un evento che si traducono (descrizione, titolo e
// descrizione SEO, note sui biglietti). La traduzione salvata vale solo finche'
// l'impronta e' la stessa: se in gestionale si corregge il testo italiano, la
// traduzione vecchia non si mostra piu' (resta l'italiano) finche' non si rifa'.
// La usano lib/eventi.ts (build) e scripts/traduci-eventi.mjs.
export function improntaEvento(e) {
  const campi = [e.description || '', e.seoTitle || '', e.seoDescription || '', e.ticketInfo || '']
  return crypto.createHash('sha1').update(JSON.stringify(campi)).digest('hex').slice(0, 16)
}
