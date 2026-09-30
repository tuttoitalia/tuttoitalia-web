// Crop che non taglia le teste, per qualsiasi spazio del sito (hero, card, colonne).
// I dati vengono da scripts/foto-focus.mjs (volti + analisi del contenuto), calcolati
// durante l'aggiornamento del sito: qui si ricava solo un object-position CSS.

export type Focus = { w: number; h: number; ft: number | null; fb: number | null; fl?: number | null; fr?: number | null; pa: number }

/** object-position verticale (0-100) per mostrare la foto in uno spazio di proporzione `ratio` (larghezza/altezza). */
export function posizioneVerticale(f: Focus | null | undefined, ratio: number): number | null {
  if (!f || !f.w || !f.h) return null
  const ch = (f.w / ratio) / f.h            // altezza della finestra, in frazione dell'altezza della foto
  if (ch >= 0.999) return null               // la foto entra tutta in altezza: nessun taglio verticale
  if (f.ft != null && f.fb != null) {
    const aria = 0.12 * ch                   // un po' di spazio sopra la testa
    const centro = (f.ft + f.fb) / 2
    let y0 = Math.min(centro - ch / 2, f.ft - aria)
    if (f.fb - f.ft > ch - aria) y0 = f.ft - aria // volti piu' alti della finestra: si tengono dall'alto
    y0 = Math.max(0, Math.min(1 - ch, y0))
    return Math.round(y0 / (1 - ch) * 100)
  }
  return f.pa
}

/** Stile per <img className="object-cover">: undefined = centro (comportamento normale). */
export function stileFoto(f: Focus | null | undefined, ratio: number, manuale?: number | null) {
  const p = manuale ?? posizioneVerticale(f, ratio)
  return p == null ? undefined : { objectPosition: `50% ${p}%` }
}

/**
 * Lato dove mettere le scritte sopra una foto (spazio di proporzione `ratio`) per NON
 * coprire i volti: il lato con piu' spazio libero. Senza volti noti: sinistra (default).
 */
export function latoTesto(f: Focus | null | undefined, ratio: number): 'sinistra' | 'destra' {
  if (!f || f.fl == null || f.fr == null || !f.w || !f.h) return 'sinistra'
  // Se la foto e' piu' larga dello spazio, ai lati viene tagliata (al centro): coordinate a schermo.
  const visibile = Math.min(1, (f.h * ratio) / f.w)
  const aSchermo = (x: number) => (x - (1 - visibile) / 2) / visibile
  const sx = aSchermo(f.fl), dx = aSchermo(f.fr)
  return (1 - dx) > sx ? 'destra' : 'sinistra'
}
