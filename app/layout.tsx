import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BannerSlot from '@/components/BannerSlot'
import LangSync from '@/components/LangSync'

// Roboto self-hosted al build (niente richiesta esterna a Google, niente FOUT)
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.tuttoitalia.ch'),
  title: {
    default: 'tuttoItalia.ch — Il portale degli italiani in Svizzera',
    template: '%s — tuttoItalia.ch',
  },
  description: 'Attualità, eventi, cultura, gastronomia e servizi per gli italiani in Svizzera.',
  openGraph: { type: 'website', siteName: 'tuttoItalia.ch', locale: 'it_CH' },
  alternates: {
    canonical: 'https://www.tuttoitalia.ch/',
    languages: {
      'it-CH': 'https://www.tuttoitalia.ch/',
      'de-CH': 'https://www.tuttoitalia.ch/de/',
      'fr-CH': 'https://www.tuttoitalia.ch/fr/',
      'en': 'https://www.tuttoitalia.ch/en/',
      'x-default': 'https://www.tuttoitalia.ch/',
    },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={roboto.variable}>
      <head>
        {/* connessione anticipata alla piattaforma che serve i banner */}
        <link rel="preconnect" href="https://my.tuttoitalia.ch" />
        {/* preload dei pesi Cooper Hewitt più usati (titoli) per evitare il FOUT */}
        <link rel="preload" href="/fonts/CooperHewitt-Bold.otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/CooperHewitt-Semibold.otf" as="font" type="font/otf" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased">
        <LangSync />
        {/* Leaderboard pubblicitario sopra la testata, come il sito storico */}
        <div className="container-tt pt-3">
          <BannerSlot slot="top-leaderboard" variant="leaderboard" label="bottom" />
        </div>
        <Header />
        <main className="min-h-[60vh]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
