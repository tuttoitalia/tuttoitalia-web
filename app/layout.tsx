import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.tuttoitalia.ch'),
  title: {
    default: 'tuttoItalia.ch — Il portale degli italiani in Svizzera',
    template: '%s — tuttoItalia.ch',
  },
  description: 'Attualità, eventi, cultura, gastronomia e servizi per gli italiani in Svizzera.',
  openGraph: { type: 'website', siteName: 'tuttoItalia.ch', locale: 'it_CH' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="font-sans antialiased">
        <Header />
        <main className="min-h-[60vh]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
