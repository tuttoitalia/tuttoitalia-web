// Crop che non taglia le teste, per qualsiasi spazio del sito (hero, card, colonne).
// I dati vengono da scripts/foto-focus.mjs (volti + analisi del contenuto), calcolati
// durante l'aggiornamento del sito: qui si ricava solo un object-position CSS.

export type Focus = { w: number; h: number; ft: number | null; fb: number | null; fl?: number | null; fr?: number | null; pa: number }

/**
 * Larghezza reale di una foto arrivata piccola (sotto i 640 px, come quelle che mandano i
 * lettori con le loro lettere), altrimenti null. Una foto così non si ingrandisce mai oltre
 * le sue dimensioni: ingrandita a tutta colonna si vede sgranata.
 */
// Posizione "automatica" delle card di rubrica e tag: il centro, come mostra il gestionale
// («automatica: centrata» nei box Foto articolo in rubrica / in tags). Va scritta nello stile:
// senza, la regola .zoom-foto img di globals.css ancora la foto in alto (18%) e il sito
// mostrerebbe un taglio diverso dall'anteprima (Alfa Romeo Cuorerosso, 19.10.2026).
export const CENTRO = '50% 50%'

export function larghezzaFotoPiccola(f: Focus | null | undefined): number | null {
  return f && f.w > 0 && f.w < 640 ? f.w : null
}

/** Aggiunge allo stile di una foto il limite alla sua larghezza reale (centrata), se è piccola.
 *  `larghezzaPosto`: spazio (in px CSS) che la foto deve riempire. Se la foto è già più larga
 *  (es. miniature da 120 px) si taglia normalmente: altrimenti una foto verticale sotto i 640 px
 *  usciva intera e lunghissima nell'elenco della rubrica (Terapia di coppia, 30.10.2026). */
export function stileFotoNonIngrandita(f: Focus | null | undefined, stile?: { objectPosition?: string }, larghezzaPosto?: number) {
  const w = larghezzaFotoPiccola(f)
  if (w && larghezzaPosto && w >= larghezzaPosto) return stile
  // altezza e proporzione libere: la foto resta intera, della sua misura, senza tagli
  return w ? { ...stile, maxWidth: w, height: 'auto', aspectRatio: 'auto', marginLeft: 'auto', marginRight: 'auto', display: 'block' as const } : stile
}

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

/** object-position orizzontale (0-100): centra i volti quando lo spazio taglia la foto ai lati. */
export function posizioneOrizzontale(f: Focus | null | undefined, ratio: number): number | null {
  if (!f || !f.w || !f.h || f.fl == null || f.fr == null) return null
  const cw = (f.h * ratio) / f.w             // larghezza della finestra, in frazione della larghezza della foto
  if (cw >= 0.999) return null               // la foto entra tutta in larghezza: nessun taglio laterale
  const centro = (f.fl + f.fr) / 2
  const x0 = Math.max(0, Math.min(1 - cw, centro - cw / 2))
  return Math.round(x0 / (1 - cw) * 100)
}

/**
 * Stile per <img className="object-cover"> che centra i volti in ENTRAMBE le direzioni
 * (miniature quadrate e schede larghe degli eventi). undefined = centro normale.
 */
export function stileFotoCentrata(f: Focus | null | undefined, ratio: number) {
  const x = posizioneOrizzontale(f, ratio)
  const y = posizioneVerticale(f, ratio)
  if (x == null && y == null) return undefined
  return { objectPosition: `${x ?? 50}% ${y ?? 50}%` }
}
