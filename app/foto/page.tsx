// Tutte le gallerie fotografiche del sito (www.tuttoitalia.ch/foto): articoli con galleria
// (gestiti in my.tuttoitalia.ch/admin/sito/gallerie) e gallerie del vecchio sito. Con ricerca.
// Fino al 19.10.2026 si chiamava /gallerie (rinvio 301 in public/.htaccess).
import type { Metadata } from 'next'
import { tutteLeFoto } from '@/lib/foto'
import ElencoFoto from '@/components/foto/ElencoFoto'

const B = 'https://www.tuttoitalia.ch'

export const metadata: Metadata = {
  title: 'Foto degli eventi italiani in Svizzera: tutte le gallerie | TuttoItalia',
  description: 'Le gallerie fotografiche di TuttoItalia: concerti, spettacoli, feste e serate della comunità italiana in Svizzera. Cerca per artista, evento, città o anno.',
  alternates: { canonical: `${B}/foto` },
  openGraph: { title: 'Foto: tutte le gallerie di TuttoItalia', description: 'Concerti, spettacoli e serate italiane in Svizzera in foto.', url: `${B}/foto`, type: 'website', locale: 'it_CH' },
}

export default function Pagina() {
  return (
    <div className="container-tt pt-8 pb-16">
      <h1 className="font-cooper font-bold text-ink text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px]">Foto</h1>
      <p className="font-sans text-[17px] leading-7 text-corpo mt-2 max-w-[680px]">
        Tutte le gallerie fotografiche di TuttoItalia: concerti, spettacoli e serate della comunità italiana in Svizzera.
      </p>
      <div className="mt-4"><ElencoFoto voci={tutteLeFoto()} /></div>
    </div>
  )
}
