import Link from 'next/link'
import type { Metadata } from 'next'
import { anniArchivio } from '@/lib/archivio'

export const metadata: Metadata = {
  title: 'Archivio',
  description: 'Tutti gli articoli di tuttoItalia.ch anno per anno, in italiano, tedesco, francese e inglese, e l’indice di tutti gli argomenti.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/archivio' },
}

export default function ArchivioPage() {
  const anni = anniArchivio()
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Archivio</h1></div>
      <p className="font-sans text-[16px] leading-[24px] text-corpo mt-6">
        Tutti gli articoli pubblicati da tuttoItalia.ch, anno per anno, nelle quattro lingue del sito.
      </p>
      <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {anni.map(({ anno, n }) => (
          <li key={anno}>
            <Link href={`/archivio/${anno}`} className="block border border-line px-4 py-3 hover:border-primary hover:text-primary transition-colors">
              <span className="font-cooper font-semibold text-[22px]">{anno}</span>
              <span className="meta-text block">{n} articoli</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        <Link href="/tags" className="font-cooper font-semibold text-[20px] hover:text-primary">Tutti gli argomenti dalla A alla Z</Link>
      </p>
    </div>
  )
}
