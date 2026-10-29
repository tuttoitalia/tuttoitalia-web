// Attributi dei bottoni "Biglietti" per il conteggio dei clic (components/ContaBiglietti.tsx).
// Si mettono sull'<a> del link della prevendita: {...attrBiglietti(e.id, 1, 'testata')}.
// Senza id evento (data del tour senza scheda nel calendario) non si conta niente.
export function attrBiglietti(evento: string | null | undefined, link: 1 | 2, punto: string): Record<string, string> {
  if (!evento) return {}
  return { 'data-biglietti': evento, 'data-link': String(link), 'data-punto': punto }
}
