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
  return ridimensionabile(src) ? `${RESIZER}?u=${encodeURIComponent(src)}&w=${w}` : src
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

/** Foto dentro l'HTML del corpo articolo: aggiunge srcset/sizes e lazy alle <img>. */
export function imgCorpo(html: string, sizes = '(min-width: 768px) 720px, 100vw'): string {
  return html.replace(/<img\b([^>]*?)\ssrc="([^"]+)"([^>]*)>/g, (tutto, prima: string, src: string, dopo: string) => {
    if (/\bsrcset=/i.test(tutto) || !ridimensionabile(src)) return tutto
    const lazy = /\bloading=/i.test(tutto) ? '' : ' loading="lazy" decoding="async"'
    return `<img${prima} src="${imgW(src, 960)}" srcset="${imgSet(src, [480, 720, 960, 1440])}" sizes="${sizes}"${lazy}${dopo}>`
  })
}
