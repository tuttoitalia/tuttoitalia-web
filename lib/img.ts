// Foto ridimensionate per lo schermo di chi legge (public/img.php sul nostro Hostpoint:
// riduce, converte in WebP e tiene in cache). Sul telefono una foto da 1 MB diventa
// ~40 KB. Funziona con le foto dei nostri archivi (media.tuttoitalia.ch, Supabase,
// vecchio CDN Webflow); qualsiasi altro indirizzo resta com'e'.
const RESIZER = 'https://www.tuttoitalia.ch/img.php'
const HOST_OK = /^https:\/\/(media\.tuttoitalia\.ch|szobnpyegmxginfcmlcq\.supabase\.co\/storage\/v1\/object\/public|cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|www\.ticketcorner\.ch)\//
const ATTIVO = process.env.NEXT_PUBLIC_IMG_RESIZE !== '0'

const ridimensionabile = (src: string | null | undefined): src is string =>
  ATTIVO && !!src && HOST_OK.test(src) && !/\.(svg|gif)(\?|$)/i.test(src)

/** URL della foto alla larghezza `w` (px reali). */
export function imgW(src: string | null | undefined, w: number): string {
  if (!src) return ''
  // v=3: riduzione Lanczos + nitidezza + WebP 90 "sharp YUV" (public/img.php, 22.10.2026);
  // cambiando URL i browser non riusano le vecchie copie morbide
  return ridimensionabile(src) ? `${RESIZER}?u=${encodeURIComponent(src)}&w=${w}&v=3` : src
}

/** srcset con piu' larghezze: il browser sceglie quella giusta per schermo e densita'. */
export function imgSet(src: string | null | undefined, larghezze: number[]): string | undefined {
  if (!ridimensionabile(src)) return undefined
  return larghezze.map(w => `${imgW(src, w)} ${w}w`).join(', ')
}

/**
 * Attributi pronti per <img>: src (versione media, ripiego) + srcSet + sizes.
 * `sizes` descrive quanto e' larga la foto sullo schermo (es. "(min-width:1024px) 33vw, 100vw").
 */
export function imgProps(src: string | null | undefined, sizes: string, larghezze: number[] = [320, 480, 640, 960, 1200, 1600]) {
  if (!src) return { src: '' }
  const set = imgSet(src, larghezze)
  if (!set) return { src }
  const media = larghezze[Math.min(2, larghezze.length - 1)]
  return { src: imgW(src, media), srcSet: set, sizes }
}

/**
 * `sizes` per una foto con object-cover in una cornice PIU' STRETTA della foto (card verticali):
 * la foto viene disegnata alta quanto la cornice, quindi larga altezza x proporzione della foto,
 * non larga quanto la cornice. `larghezze` = [media query, larghezza della cornice] (l'ultima
 * senza media query); ogni larghezza si moltiplica per quanto la foto deborda ai lati.
 * fotoRatio sconosciuto = 1,5 (la maggior parte delle foto e' orizzontale 3:2). zoom = hover.
 */
export function sizesCover(fotoRatio: number | null | undefined, cornice: number, larghezze: [string | null, number, 'px' | 'vw'][], zoom = 1.05): string {
  const k = Math.max(1, (fotoRatio && fotoRatio > 0 ? fotoRatio : 1.5) / cornice) * zoom
  return larghezze.map(([mq, n, u]) => `${mq ? mq + ' ' : ''}${Math.round(n * k)}${u}`).join(', ')
}

/** Foto dentro l'HTML del corpo articolo: aggiunge srcset/sizes e lazy alle <img>. */
export function imgCorpo(html: string, sizes = '(min-width: 768px) 720px, 100vw'): string {
  return html.replace(/<img\b([^>]*?)\ssrc="([^"]+)"([^>]*)>/g, (tutto, prima: string, src: string, dopo: string) => {
    if (/\bsrcset=/i.test(tutto) || !ridimensionabile(src)) return tutto
    const lazy = /\bloading=/i.test(tutto) ? '' : ' loading="lazy" decoding="async"'
    return `<img${prima} src="${imgW(src, 960)}" srcset="${imgSet(src, [480, 720, 960, 1440])}" sizes="${sizes}"${lazy}${dopo}>`
  })
}

/**
 * Visori a tutto schermo: scarica in anticipo le foto vicine (stessa misura che il browser
 * sceglierebbe dal srcset), cosi' la freccia mostra subito la foto dopo (02.11.2026).
 */
export function precaricaFoto(srcs: (string | null | undefined)[], sizes: string, larghezze: number[]) {
  if (typeof window === 'undefined') return
  for (const src of srcs) {
    if (!src) continue
    const p = imgProps(src, sizes, larghezze)
    const im = new Image()
    if (p.srcSet) { im.sizes = p.sizes || ''; im.srcset = p.srcSet }
    im.src = p.src
  }
}
