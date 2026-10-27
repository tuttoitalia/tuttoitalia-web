import Link from '@/components/Link'
import type { Articolo } from '@/lib/content'
import { leggiDi, diAutore } from '@/lib/content'
import { imgProps } from '@/lib/img'
import { stileFoto, stileFotoNonIngrandita } from '@/lib/foto-focus'
import { fotoNitida } from '@/lib/foto-card'
import { titoloStretto } from '@/lib/impostazioni'

// Card in stile "grid-post" del sito storico: immagine, categoria maiuscola,
// autore/data, titolo Cooper Hewitt 17px, "Leggi l'articolo".
// breve: titolo breve (Regia del sito), solo nelle fasce strette della prima pagina
export default function ArticleCard({ a, cover = false, breve = false }: { a: Articolo; cover?: boolean; breve?: boolean }) {
  // la foto piu' nitida fra originale e copertina (lib/foto-card.ts)
  const img = fotoNitida(a, 1.35).src
  return (
    <article className="flex flex-col h-full">
      <Link href={`/news/${a.slug}`} className="block">
        {img ? (
          cover ? (
            <span className="block zoom-foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(img, '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading="lazy" className="w-full h-[220px] object-cover" style={stileFotoNonIngrandita(img === a.image ? a.focus_image : a.focus_thumb, stileFoto(img === a.image ? a.focus_image : a.focus_thumb, 1.35))} />
            </span>
          ) : (
            <span className="flex justify-center zoom-foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(img, '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw', [320, 480, 640, 960])} alt={a.title} loading="lazy" className="max-h-[350px] w-auto max-w-full" />
            </span>
          )
        ) : null}
      </Link>
      <div className="mt-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {a.category_name && a.category_slug && (
            <Link href={`/rubrica/${a.category_slug}`} className="uppercase-cat hover:text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
          )}
          {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
        </div>
        <Link href={`/news/${a.slug}`} className="block group">
          <h3 className="card-title mt-2 mb-2 group-hover:text-primary transition-colors">{breve ? titoloStretto(a) : a.title}</h3>
        </Link>
        <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
      </div>
    </article>
  )
}
