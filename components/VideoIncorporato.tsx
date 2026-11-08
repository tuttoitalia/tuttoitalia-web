// Video incorporato di un altro sito (YouTube, Vimeo, Instagram, TikTok) nell'articolo. Instagram e TikTok sono
// verticali: riquadro stretto e alto, centrato; gli altri 16:9 a tutta larghezza (Cirano, 08.11.2026).
// L'indirizzo arriva gia' convertito da lib/i18n.ts youtubeEmbed (video_link del gestionale).
export function videoVerticale(src: string): boolean {
  return /instagram\.com\/(?:p|reel|tv)\/[\w-]+\/embed|tiktok\.com\/embed\//i.test(src)
}

export default function VideoIncorporato({ src, title, tondo }: { src: string; title: string; tondo?: boolean }) {
  if (videoVerticale(src)) {
    const tiktok = /tiktok\.com/i.test(src)
    return (
      <div className={`mx-auto w-full overflow-hidden bg-white ${tiktok ? 'max-w-[340px]' : 'max-w-[400px]'} ${tondo ? 'sm:rounded-md' : ''}`}>
        <iframe src={src} className={`w-full border-0 ${tiktok ? 'h-[740px]' : 'h-[720px]'}`} title={title} scrolling="no" loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />
      </div>
    )
  }
  return <iframe src={src} className={`w-full aspect-video border-0 ${tondo ? 'sm:rounded-md' : ''}`} allowFullScreen title={title} />
}
