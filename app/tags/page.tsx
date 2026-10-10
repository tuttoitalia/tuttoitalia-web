import Link from 'next/link'
import type { Metadata } from 'next'
import { tagIndice } from '@/lib/archivio'

export const metadata: Metadata = {
  title: 'Argomenti dalla A alla Z',
  description: 'Tutti gli argomenti di tuttoItalia.ch: artisti, città, eventi, aziende e temi della comunità italiana in Svizzera.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/tags' },
}

export default function TagIndicePage() {
  const gruppi = tagIndice()
  return (
    <div className="container-tt py-10">
      <p className="meta-text"><Link href="/archivio" className="hover:text-primary">Archivio</Link></p>
      <div className="bordered-title mt-2"><h1 className="bt-heading text-[26px]">Argomenti dalla A alla Z</h1></div>
      <nav className="mt-6 flex flex-wrap gap-x-3 gap-y-1">
        {gruppi.map(g => <a key={g.lettera} href={`#lettera-${g.lettera === '#' ? 'altro' : g.lettera}`} className="font-cooper font-semibold hover:text-primary">{g.lettera}</a>)}
      </nav>
      {gruppi.map(g => (
        <section key={g.lettera} id={`lettera-${g.lettera === '#' ? 'altro' : g.lettera}`} className="mt-8">
          <h2 className="font-cooper font-semibold text-[22px] border-b border-line pb-1">{g.lettera}</h2>
          <ul className="mt-3 columns-1 sm:columns-2 lg:columns-3 gap-6">
            {g.tags.map(t => (
              <li key={t.slug} className="font-sans text-[15px] leading-[26px] break-inside-avoid">
                <Link href={`/tags/${t.slug}`} className="text-ink hover:text-primary">{t.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
