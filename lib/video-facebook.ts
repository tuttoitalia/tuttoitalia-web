// Video di Facebook nell'articolo (Cirano, 03.11.2026, simulazione A https://claude.ai/artifact/SY1vVjnWNup3s9Daer3U4n).
// Il gestionale riconosce il link (anche il codice iframe) e salva il link del video in video_link; la forma
// (verticale per i Reel) e la riga sotto il video arrivano da foto_meta.video_forma / .video_credito.
export type FormaVideo = 'verticale' | 'orizzontale' | 'quadrato'

const RE_FB = /^https?:\/\/(?:www\.|m\.|web\.)?(?:facebook\.com|fb\.watch)\//i

export function isFacebook(url: string | null | undefined): boolean {
  return !!url && RE_FB.test(url)
}

export function formaFacebook(url: string, scelta?: FormaVideo | null): FormaVideo {
  if (scelta) return scelta
  return /\/reel\/|\/share\/r\//.test(url) ? 'verticale' : 'orizzontale'
}

// Indirizzo del lettore di Facebook. La larghezza richiesta e' quella massima del riquadro sul sito.
export function embedFacebook(url: string, forma: FormaVideo): string {
  const w = forma === 'verticale' ? 360 : forma === 'quadrato' ? 560 : 900
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=${w}`
}
