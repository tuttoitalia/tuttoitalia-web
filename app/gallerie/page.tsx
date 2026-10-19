// Elenco delle gallerie fotografiche degli eventi (www.tuttoitalia.ch/gallerie).
import type { Metadata } from 'next'
import Link from 'next/link'
import { tutteGallerie, dataGalleria } from '@/lib/gallerie'
import { imgProps } from '@/lib/img'

const B = 'https://www.tuttoitalia.ch'

export const metadata: Metadata = {
  title: 'Gallerie fotografiche degli eventi italiani in Svizzera | TuttoItalia',
  description: 'Le foto dei concerti e delle serate italiane in Svizzera scattate per TuttoItalia: Lazza, Nek, Andrea Pucci, Moon & Stars Locarno e altri eventi.',
  alternates: { canonical: `${B}/gallerie` },
  openGraph: { title: 'Gallerie fotografiche', description: 'Le foto dei concerti e delle serate italiane in Svizzera.', url: `${B}/gallerie`, type: 'website', locale: 'it_CH' },
}

export default function Pagina() {
  const gallerie = tutteGallerie()
  return (
    <div className="container-tt py-10">
      <h1 className="font-cooper font-bold text-ink text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px]">Gallerie fotografiche</h1>
      <p className="font-sans text-[17px] leading-7 text-corpo mt-2 max-w-[680px]">
        Le foto dei concerti e delle serate italiane in Svizzera, scattate per TuttoItalia.
      </p>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-10 mt-8">
        {gallerie.map(g => (
          <li key={g.slug}>
            <Link href={`/gallerie/${g.slug}`} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-line/50">
                {g.copertina && /* eslint-disable-next-line @next/next/no-img-element */
                  <img {...imgProps(g.copertina, '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw', [480, 640, 960])} alt={g.titolo} loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />}
              </div>
              <h2 className="card-title mt-3 group-hover:text-primary">{g.titolo}</h2>
              <p className="font-sans text-[14px] text-corpo mt-1">{[dataGalleria(g.data), g.luogo, `${g.foto.length} foto`].filter(Boolean).join(' · ')}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
