// Ritaglio di base delle foto di galleria nelle miniature (16.11.2026): si tiene la parte alta della foto,
// cosi' le teste restano dentro. Vale finche' nel gestionale non si sposta la foto a mano («Posiziona la foto»,
// tuttoitalia-platform lib/fuoco-foto.ts, tenere uguale). Senza dipendenze dal server: lo usano anche i client.
export const FUOCO_BASE = '50% 20%'
