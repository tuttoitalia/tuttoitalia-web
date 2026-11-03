import { embedFacebook, formaFacebook, type FormaVideo } from '@/lib/video-facebook'

const DA: Record<string, string> = { it: 'Video da', de: 'Video von', fr: 'Vidéo de', en: 'Video from' }

// Video di Facebook nell'articolo: Reel verticale centrato, orizzontale largo quanto il riquadro.
// Sotto, la riga «Video da Facebook · ...» (foto_meta.video_credito) con il link al video.
export default function VideoFacebook({ url, forma: scelta, credito, lang, title, tondo }: {
  url: string; forma?: FormaVideo | null; credito?: string | null; lang: string; title: string; tondo?: boolean
}) {
  const forma = formaFacebook(url, scelta)
  const box = forma === 'verticale' ? 'mx-auto w-full max-w-[360px] aspect-[9/16]' : forma === 'quadrato' ? 'mx-auto w-full max-w-[560px] aspect-square' : 'w-full aspect-video'
  const resto = (credito || '').replace(/^\s*(video\s+(da|von|from)|vidéo\s+de)\s+facebook\s*[·\-:]?\s*/i, '').trim()
  return (
    <figure>
      <div className={`${box} overflow-hidden bg-black ${tondo ? 'sm:rounded-md' : ''}`}>
        <iframe src={embedFacebook(url, forma)} className="h-full w-full border-0" title={title} scrolling="no" allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" loading="lazy" />
      </div>
      <figcaption className="mt-2 text-center font-sans text-[13px] text-corpo">
        {DA[lang] || DA.it} <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1877f2] hover:underline">Facebook</a>{resto ? ` · ${resto}` : ''}
      </figcaption>
    </figure>
  )
}
