import type { CSSProperties } from 'react'
import type { Articolo } from './content'
import { posizioneVerticale, type Focus } from './foto-focus'
import { imgW } from './img'

// Quale foto mettere in una card (Cirano, 20.10.2026: «devi mettere a fuoco le foto, usa gli
// originali che sono foto grandi»). La copertina (thumb) e' spesso piccola, 600-900 px: allargata
// su una card verticale si sgrana. Si usa la foto grande originale, salvo quando la copertina ha
// davvero piu' pixel utili nel ritaglio richiesto. Foto senza misure note: vince la grande.
// Poi il ritaglio si centra sui volti (o sul punto scelto a mano nel gestionale).

const pixelUtili = (f: Focus | null | undefined, ratio: number) => (f && f.w && f.h ? Math.min(f.w, f.h * ratio) : 0)

type ConFoto = Pick<Articolo, 'image' | 'thumb' | 'focus_image' | 'focus_thumb'> & Partial<Pick<Articolo, 'card_focus' | 'foto_pos_y' | 'foto_posto' | 'foto_posto_focus' | 'foto_posti'>>

/** Posti con il punto scelto a mano nella finestra «Foto e video» (foto_meta.posti, 02.11.2026). */
// evidenza: la notizia a tutto schermo «News in evidenza» della home (09.11.2026)
export type PostoManuale = 'articolo_m' | 'apertura' | 'apertura_m' | 'regione' | 'regione_m' | 'riga' | 'mini' | 'card' | 'continua' | 'un16' | 'un1' | 'rubrica_ap' | 'evidenza' | 'evidenza_l' | 'rubrica_ev' | 'rubrica_ev_m'
/** object-position scelto a mano per quel posto, se c'e': vince sul taglio automatico. */
export const posManuale = (a: Partial<Pick<Articolo, 'foto_posti'>>, k: PostoManuale): string | null => a.foto_posti?.[k] || null

/** Ingrandimento scelto con + e − nella finestra «Foto e video» (foto_meta.zoom_posti, 05.11.2026). */
export type PostoZoom = 'articolo_m' | 'apertura' | 'regione' | 'riga' | 'mini' | 'card' | 'continua' | 'un16' | 'un1' | 'rubrica_ap' | 'rubrica' | 'tag' | 'evidenza' | 'rubrica_ev' | 'rubrica_ev_m'
export const zoomPosto = (a: Partial<Pick<Articolo, 'zoom_posti'>>, k: PostoZoom): number | null => {
  const z = Number(a.zoom_posti?.[k])
  // da 0,8 a 3: sotto 1 solo dove il gestionale lo permette (Continua con la lettura, 05.11.2026)
  return z > 0 && z !== 1 ? Math.max(0.5, Math.min(3, z)) : null
}
/** Foto intera rimpicciolita (Cirano, 09.12.2026): scala della foto «contain» salvata dal gestionale in
 *  zoom_posti.<posto>_s (PostiFoto scalaIntera). Senza, resta il vecchio zoom attorno al punto. */
export const scalaIntera = (a: Partial<Pick<Articolo, 'zoom_posti'>>, k: PostoZoom): number | null => {
  const z = zoomPosto(a, k)
  const s = Number((a.zoom_posti as Record<string, number> | undefined)?.[`${k}_s`])
  return z && z < 1 && s >= 1 ? Math.min(4, s) : null
}
/** Sfondo sfocato dietro la foto intera: la stessa foto piccolissima, allargata dal browser. */
export const sfondoSfocato = (src: string) => `url("${imgW(src, 40)}")`
/** Aggiunge l'ingrandimento allo stile della foto: proprieta' CSS `scale` (si somma al transform del
 *  passaggio del mouse) con origine nel punto della foto, come l'anteprima del gestionale (Quadro in PostiFoto.tsx). */
export function conZoom<T extends CSSProperties | undefined>(a: Partial<Pick<Articolo, 'zoom_posti'>>, k: PostoZoom, stile: T, pos?: string | null, src?: string | null): T {
  const z = zoomPosto(a, k)
  if (!z) return stile
  const s = scalaIntera(a, k)
  if (s) {
    // foto intera: contain piu' scale(s) con origine nel punto scelto da' lo stesso taglio dell'anteprima
    const st = (stile || {}) as CSSProperties
    const origine = pos || (st.objectPosition as string) || (st.backgroundPosition as string) || '50% 50%'
    const fondo = src ? sfondoSfocato(src) : null
    if (st.backgroundImage) return { ...st, backgroundImage: fondo ? `${st.backgroundImage}, ${fondo}` : st.backgroundImage, backgroundSize: fondo ? 'contain, cover' : 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: fondo ? `${st.backgroundPosition || origine}, center` : st.backgroundPosition, scale: String(s), transformOrigin: origine } as T
    return { ...st, objectFit: 'contain', scale: String(s), transformOrigin: origine, ...(fondo ? { backgroundImage: fondo, backgroundSize: 'cover', backgroundPosition: 'center' } : {}) } as T
  }
  return { ...(stile || {}), scale: String(z), transformOrigin: pos || ((stile as CSSProperties | undefined)?.objectPosition as string) || '50% 50%' } as T
}

// articolo_m: la foto in cima alla notizia sul telefono (06.11.2026), di serie la copertina
export type PostoFoto = 'articolo_m' | 'apertura' | 'apertura_m' | 'card' | 'rubrica' | 'tag' | 'mini' | 'riga' | 'correlati' | 'regione' | 'rubrica_ap' | 'un16' | 'un1'

// Foto scelta per ogni formato (gestionale, Foto e video): copertina di serie, oppure la hero o una foto
// qualsiasi dell'articolo (02.11.2026). Miniatura, riga notizie e correlati seguono la foto delle card
// se per loro non e' stata scelta un'altra foto.
// Dal 06.11.2026 ogni posto puo' avere la sua foto (gestionale foto_meta.foto_posti, Cirano: «cambio la foto
// di Dalla tua regione, viene cambiata solo la'»): senza una sua, segue quella del posto indicato qui.
// La stessa catena e' nel gestionale (ArticoloEditor, sceltaSito): se cambia qui, va cambiata anche li'.
// apertura_m: foto della prima pagina sul telefono, senza scelta quella su computer (09.12.2026)
const RIPIEGO: Partial<Record<PostoFoto, PostoFoto>> = { apertura_m: 'apertura', mini: 'card', riga: 'card', correlati: 'card', regione: 'card', un16: 'card', un1: 'mini', rubrica_ap: 'rubrica' }
function sceltaPosto(a: ConFoto, posto: PostoFoto): string | undefined {
  const r = RIPIEGO[posto]
  return a.foto_posto?.[posto] || (r ? sceltaPosto(a, r) : undefined)
}

/** La foto di un formato: quella scelta nel gestionale, se no la copertina; la hero solo se la copertina manca. */
export function fotoPosto(a: ConFoto, posto: PostoFoto): string | null {
  return sceltaPosto(a, posto) || a.thumb || a.image || null
}

/** L'articolo con la foto del formato messa al posto della copertina: i calcoli di ritaglio che partono
 *  da `thumb` (punto focale, volti) lavorano cosi' sulla foto scelta. Il punto scelto a mano per le card
 *  vale solo sulla foto delle card: con una foto diversa il taglio torna automatico sui volti. */
export function conFotoPosto<T extends ConFoto>(a: T, posto: PostoFoto): T {
  const u = sceltaPosto(a, posto)
  if (!u) return a
  const focus = u === a.image ? a.focus_image : u === a.thumb ? a.focus_thumb : (a.foto_posto_focus?.[u] ?? null)
  const fotoCard = a.foto_posto?.card || a.thumb || a.image
  return { ...a, thumb: u, focus_thumb: focus, ...(posto !== 'card' && u !== fotoCard ? { card_focus: undefined } : {}) }
}

// 23.10.2026 (Cirano): «e' sbagliato usare la foto hero per la copertina nelle notizie, usa la foto
// copertina». La copertina e' la foto scelta per rappresentare la notizia (la hero puo' essere
// un'altra immagine): nelle card vince SEMPRE la copertina, la grande solo se la copertina manca.
// La nitidezza resta affidata alla copertina servita alla sua risoluzione originale (srcset).
/** La foto della card: la copertina; la grande solo se la copertina manca. */
export function fotoNitida(a: ConFoto, _ratio = 1.5): { src: string | null; focus: Focus | null; grande: boolean } {
  if (!a.image && !a.thumb) return { src: null, focus: null, grande: false }
  const grande = !a.thumb
  return grande
    ? { src: a.image!, focus: a.focus_image ?? null, grande: true }
    : { src: a.thumb!, focus: a.focus_thumb ?? null, grande: false }
}

/** Taglio automatico di rubriche e tag (02.11.2026, Cirano: «Triple X Fitness, vengono tagliate le facce»):
 *  prima era sempre il centro; ora sui volti della foto `img` per la proporzione `ratio`, il centro
 *  solo se della foto non si sa nulla. Il punto scelto a mano nel gestionale (rubrica_pos, tag_pos) vince. */
export function posizioneAutomatica(a: ConFoto, img: string, ratio: number): string {
  const f = img === a.image ? a.focus_image : img === a.thumb ? a.focus_thumb : (a.foto_posto_focus?.[img] ?? null)
  return fotoCard({ image: null, thumb: img, focus_image: null, focus_thumb: f }, ratio).pos || '50% 50%'
}

/** Foto e object-position per una card di proporzione `ratio`: punto scelto nel gestionale, se no i volti. */
export function fotoCard(a: ConFoto, ratio: number): { src: string | null; pos: string | null; fr: number | null } {
  // il punto scelto nel gestionale vale sulla foto della card: la copertina (dal 23.10.2026
  // il riquadro del gestionale mostra la copertina), la grande solo se la copertina manca
  const k = a.card_focus
  if (k && (a.image || a.thumb)) {
    const src = (a.thumb || a.image)!
    const f = src === a.thumb ? a.focus_thumb : a.focus_image
    if (!f || !f.w || !f.h) return { src, pos: `${k.x}% ${k.y}%`, fr: null }
    const fr = f.w / f.h
    const asse = (v: number, vis: number) => (vis >= 0.999 ? 50 : Math.round(Math.max(0, Math.min(1, (v / 100 - vis / 2) / (1 - vis))) * 100))
    return { src, pos: `${asse(k.x, Math.min(1, ratio / fr))}% ${asse(k.y, Math.min(1, fr / ratio))}%`, fr }
  }
  const { src, focus: f, grande } = fotoNitida(a, ratio)
  if (!src) return { src: null, pos: null, fr: null }
  const y = grande ? (a.foto_pos_y ?? posizioneVerticale(f, ratio)) : posizioneVerticale(f, ratio)
  let x: number | null = null
  if (f && f.w && f.h && f.fl != null && f.fr != null) {
    const cw = (f.h * ratio) / f.w // larghezza della finestra, in frazione della larghezza della foto
    if (cw < 0.999) {
      const x0 = Math.max(0, Math.min(1 - cw, (f.fl + f.fr) / 2 - cw / 2))
      x = Math.round((x0 / (1 - cw)) * 100)
    }
  }
  return { src, pos: x == null && y == null ? null : `${x ?? 50}% ${y ?? 50}%`, fr: f && f.w && f.h ? f.w / f.h : null }
}
