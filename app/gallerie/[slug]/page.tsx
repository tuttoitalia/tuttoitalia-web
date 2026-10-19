// Una galleria fotografica (www.tuttoitalia.ch/gallerie/<slug>): tutte le foto con lightbox,
// collegamento alla scheda dell'evento. Dati: lib/gallerie.ts.
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { tutteGallerie, galleriaBySlug, dataGalleria } from '@/lib/gallerie'
import { eventiConArchivio } from '@/lib/eventi'
import { eventoPathL } from '@/lib/eventi-i18n'
import { imgW } from '@/lib/img'
import GrigliaFoto from '@/components/gallerie/GrigliaFoto'

const B = 'https://www.tuttoitalia.ch'

export function generateStaticParams() {
  return tutteGallerie().map(g => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const g = galleriaBySlug(slug)
  if (!g) return {}
  const desc = `${g.foto.length} foto di ${g.titolo.replace(/^Foto /, '')}${g.luogo ? `, ${g.luogo}` : ''}${g.data ? `, ${dataGalleria(g.data)}` : ''}.${g.fotografo ? ` Foto di ${g.fotografo}.` : ''}`
  return {
    title: `${g.titolo}: galleria fotografica | TuttoItalia`,
    description: desc,
    keywords: g.parole,
    alternates: { canonical: `${B}/gallerie/${g.slug}` },
    openGraph: { title: g.titolo, description: desc, url: `${B}/gallerie/${g.slug}`, type: 'article', locale: 'it_CH', images: g.copertina ? [{ url: imgW(g.copertina, 1200) }] : [] },
  }
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const g = galleriaBySlug(slug)
  if (!g) notFound()
  const ev = g.eventoId ? eventiConArchivio().find(e => e.id === g.eventoId) : undefined
  const ld = {
    '@context': 'https://schema.org', '@type': 'ImageGallery', name: g.titolo, url: `${B}/gallerie/${g.slug}`,
    ...(g.descrizione ? { description: g.descrizione } : {}),
    ...(g.fotografo ? { author: { '@type': 'Person', name: g.fotografo } } : {}),
    ...(g.data ? { datePublished: g.data } : {}),
    image: g.foto.slice(0, 30).map(f => ({ '@type': 'ImageObject', contentUrl: f, ...(g.fotografo ? { creator: { '@type': 'Person', name: g.fotografo } } : {}) })),
  }

  return (
    <div className="container-tt py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav aria-label="Percorso" className="meta-text mb-4"><Link href="/gallerie" className="hover:text-primary">‹ Tutte le gallerie</Link></nav>
      <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[40px] sm:leading-[48px]">{g.titolo}</h1>
      <p className="font-sans text-[16px] sm:text-[17px] text-corpo mt-2">
        {[dataGalleria(g.data), g.luogo, `${g.foto.length} foto`, g.fotografo ? `foto di ${g.fotografo}` : null].filter(Boolean).join(' · ')}
      </p>
      {ev && (
        <p className="font-sans text-[16px] mt-3">
          <Link href={eventoPathL(ev.slug, 'it')} className="text-[#0a7343] dark:text-[rgb(var(--ev-verde))] font-semibold hover:underline">Vai alla scheda dell&apos;evento ›</Link>
        </p>
      )}
      <div className="mt-6"><GrigliaFoto foto={g.foto} titolo={g.titolo} /></div>
    </div>
  )
}
