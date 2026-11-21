import Link from '@/components/Link'
import type { Metadata } from 'next'
import MappaMondo from '@/components/gastronomia/MappaMondo'
import { RISTORANTI_MONDO } from '@/lib/ristoranti-mondo'
import { SITO } from '@/components/rubrica/testi'

// Dove si mangia italiano nel mondo (Cirano, 21.11.2026): /gastronomia/mappa.
// I locali sono in lib/ristoranti-mondo.ts; la guida svizzera resta in /rubrica/gastronomia/guida.
const TITOLO = 'Dove si mangia italiano nel mondo'
const DESCRIZIONE = 'La mappa di tuttoItalia.ch dei ristoranti e delle pizzerie italiane da scoprire: chef stellati, pizzaioli e locali in Italia e nel mondo.'

export const metadata: Metadata = {
  title: TITOLO,
  description: DESCRIZIONE,
  alternates: { canonical: `${SITO}/gastronomia/mappa` },
  openGraph: { title: TITOLO, description: DESCRIZIONE, url: `${SITO}/gastronomia/mappa`, type: 'website', siteName: 'tuttoItalia.ch' },
  twitter: { card: 'summary_large_image', title: TITOLO, description: DESCRIZIONE },
}

export default function MappaGastronomia() {
  const paesi = new Set(RISTORANTI_MONDO.map(r => r.paese)).size
  return (
    <div className="container-tt pb-12">
      <nav className="meta-text mt-6 pb-3">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <li><Link href="/" className="hover:text-primary hover:underline underline-offset-2">tuttoItalia.ch</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/rubrica/gastronomia" className="hover:text-primary hover:underline underline-offset-2">Gastronomia</Link></li>
          <li aria-hidden="true">/</li>
          <li>Mappa</li>
        </ol>
      </nav>
      <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[42px] sm:leading-[48px]">{TITOLO}</h1>
      <p className="font-sans text-[16px] leading-6 text-corpo mt-2 max-w-3xl">
        {RISTORANTI_MONDO.length} locali in {paesi} paesi: chef e pizzaioli italiani da conoscere. Tocca un punto sulla cartina o un nome nell’elenco.
      </p>
      <MappaMondo locali={RISTORANTI_MONDO} />
      <p className="font-sans text-[14px] text-corpo mt-6">
        Cerchi un ristorante italiano in Svizzera? <Link href="/rubrica/gastronomia/guida" className="text-primary font-semibold hover:underline">Ecco la guida per città</Link>.
      </p>
    </div>
  )
}
