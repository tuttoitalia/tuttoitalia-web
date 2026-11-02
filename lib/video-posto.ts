// Dove esce il video dell'articolo (Cirano, 02.11.2026, simulazione «Dove esce il video»): una volta sola.
//   alto     = sotto il banner, prima del testo (com'era sempre)
//   testo    = nel testo, nel punto scelto nel gestionale: il blocco in alto non c'e'
//   apertura = al posto della foto grande
//   nessuno  = non nell'articolo (resta in «Video della settimana» e nella scheda per Google)
// Si sceglie in my.tuttoitalia.ch (foto_meta.video_dove). Senza scelta: se lo stesso video e' gia'
// nel testo vale «testo», altrimenti «alto». Cosi' lo stesso video non esce mai due volte.
export type PostoVideo = 'alto' | 'testo' | 'apertura' | 'nessuno'

/** Chiave che riconosce lo stesso video in due indirizzi diversi (embed, watch, file con ?v=). */
export function chiaveVideo(url: string): string {
  const yt = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)
  if (yt) return 'yt:' + yt[1]
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return 'vm:' + vm[1]
  const file = url.match(/\/([\w-]+)\.(?:mp4|webm|mov|m4v)(?:[?#]|$)/i)
  if (file) return 'file:' + file[1]
  return 'url:' + url.replace(/[?#].*$/, '')
}

/** Il video e' gia' dentro il testo dell'articolo? */
export function videoNelTesto(video: string | null | undefined, corpo: string | null | undefined): boolean {
  if (!video || !corpo) return false
  const k = chiaveVideo(video)
  for (const m of corpo.matchAll(/<(?:iframe|video|source)\b[^>]*\bsrc=["']([^"']+)["']/gi)) if (chiaveVideo(m[1]) === k) return true
  return false
}

export function postoVideo(scelto: string | null | undefined, video: string | null | undefined, corpo: string | null | undefined): PostoVideo {
  if (scelto === 'alto' || scelto === 'testo' || scelto === 'apertura' || scelto === 'nessuno') return scelto
  return videoNelTesto(video, corpo) ? 'testo' : 'alto'
}
