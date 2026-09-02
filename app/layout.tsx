import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BannerSlot from '@/components/BannerSlot'
import LangSync from '@/components/LangSync'

// Roboto self-hosted (woff2 nel repo): niente richiesta a Google al build,
// evita il bug di Turbopack su next/font/google in output:export.
const roboto = localFont({
  src: [
    { path: './fonts/Roboto-300.woff2', weight: '300', style: 'normal' },
    { path: './fonts/Roboto-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Roboto-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/Roboto-700.woff2', weight: '700', style: 'normal' },
  ],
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
      'de-CH': 'https://www.tuttoitalia.ch/de',
      'fr-CH': 'https://www.tuttoitalia.ch/fr',
      'en': 'https://www.tuttoitalia.ch/en',
      'x-default': 'https://www.tuttoitalia.ch/',
    },
    // Feed RSS, uno per lingua: e' cosi' che lettori, aggregatori e Listmonk
    // li trovano senza che nessuno debba conoscere l'indirizzo a memoria.
    types: {
      'application/rss+xml': [
        { url: 'https://www.tuttoitalia.ch/rss.xml', title: 'TuttoItalia.ch — Notizie' },
        { url: 'https://www.tuttoitalia.ch/de/rss.xml', title: 'TuttoItalia.ch — Nachrichten' },
        { url: 'https://www.tuttoitalia.ch/fr/rss.xml', title: 'TuttoItalia.ch — Actualités' },
        { url: 'https://www.tuttoitalia.ch/en/rss.xml', title: 'TuttoItalia.ch — News' },
      ],
    },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={roboto.variable}>
      <head>
        {/* Applica il tema scelto (chiaro/scuro) PRIMA del paint: niente flash.
            Se l'utente non ha scelto, decide il sistema (prefers-color-scheme). */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){try{var t=localStorage.getItem('tema');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();" }} />
        {/* Google Ads/AdSense: loader globale, attivo SOLO se è impostato l'ID
            publisher (env NEXT_PUBLIC_ADSENSE_CLIENT = ca-pub-XXXX). Groundwork:
            senza ID non carica nulla. Gli slot AdSense/reti esterne (TradeDoubler,
            GAM, affiliati) arrivano come "codice" dall'ad-server e li rende <AdCode>. */}
        {process.env.NEXT_PUBLIC_ADSENSE_CLIENT && (
          // eslint-disable-next-line @next/next/no-sync-scripts
          <script async crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT}`} />
        )}
        {/* connessione anticipata alla piattaforma che serve i banner */}
        <link rel="preconnect" href="https://my.tuttoitalia.ch" />
        {/* preload dei pesi Cooper Hewitt più usati (titoli) per evitare il FOUT */}
        <link rel="preload" href="/fonts/CooperHewitt-Bold.otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/CooperHewitt-Semibold.otf" as="font" type="font/otf" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased">
        <LangSync />
        {/* Leaderboard pubblicitario sopra la testata, attaccato in alto (niente margine bianco) */}
        <div className="container-tt">
          <BannerSlot slot="top-leaderboard" variant="leaderboard" label="bottom" />
        </div>
        <Header />
        <main className="min-h-[60vh]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
