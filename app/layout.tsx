import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
// modalita' notte: fondi chiari e testi scuri scritti a mano (generato, scripts/genera-notte-css.mjs)
import './notte-auto.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import NewsletterSezione from '@/components/NewsletterSezione'
import BannerTop from '@/components/BannerTop'
import Topscroll from '@/components/Topscroll'
import CookieConsent from '@/components/CookieConsent'
import ContaBiglietti from '@/components/ContaBiglietti'
import TracciaEventi from '@/components/TracciaEventi'
import { ZONA_HEAD_SCRIPT } from '@/lib/zona-head'
import { MEMBRO_HEAD_SCRIPT } from '@/lib/membro-head'
import { schemaSito, ldJson } from '@/lib/schema'
import LangSync from '@/components/LangSync'
import ScrollInCima from '@/components/ScrollInCima'
import ZoneNotizie from '@/components/ZoneNotizie'
import TendineStrette from '@/components/TendineStrette'

// Roboto self-hosted (woff2 nel repo): niente richiesta a Google al build,
// evita il bug di Turbopack su next/font/google in output:export.
// Il file è il Roboto VARIABILE (asse wght 100-900, stessa versione 3.015 di Google Fonts
// usata da Webflow): va dichiarato con il range di pesi, altrimenti il browser usa sempre
// l'istanza 400 e simula grassetti e medium invece di usare quelli veri.
const roboto = localFont({
  src: [{ path: './fonts/Roboto-400.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-roboto',
  display: 'swap',
})

// Montserrat semi-grassetto (OFL, app/fonts/Montserrat-OFL.txt): il gemello libero del
// Gotham di Corriere Style, usato SOLO per le voci del menu rubriche (.voce-menu).
const montserrat = localFont({
  src: [
    { path: './fonts/Montserrat-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/Montserrat-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-menu',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.tuttoitalia.ch'),
  // iPhone/Safari: niente link automatici su indirizzi, numeri, date ed email (05.11.2026: nel titolo
  // «Zürichsee-Challenge 104 km a» usciva sottolineato a puntini come se fosse un indirizzo)
  formatDetection: { telephone: false, address: false, email: false, date: false },
  title: {
    default: 'tuttoItalia.ch | Il portale degli italiani in Svizzera',
    template: '%s | tuttoItalia.ch',
  },
  description: 'Attualità, eventi, cultura, gastronomia e servizi per gli italiani in Svizzera. Il primo giornale online in lingua italiana in Svizzera, dal 2003.',
  openGraph: { type: 'website', siteName: 'tuttoItalia.ch', locale: 'it_CH', images: [{ url: '/og/tuttoitalia.png', width: 1200, height: 630, alt: 'tuttoItalia.ch' }] },
  twitter: { card: 'summary_large_image', images: ['/og/tuttoitalia.png'] },
  alternates: {
    // Niente canonical/hreflang qui: il layout li passerebbe a ogni pagina che non
    // dichiara i suoi, e Google le leggerebbe come duplicati della home. Ogni pagina
    // indicizzabile ha il proprio (lib/seo.ts); la home li mette in app/page.tsx.
    // Feed RSS, uno per lingua: e' cosi' che lettori, aggregatori e Listmonk
    // li trovano senza che nessuno debba conoscere l'indirizzo a memoria.
    types: {
      'application/rss+xml': [
        { url: 'https://www.tuttoitalia.ch/rss.xml', title: 'TuttoItalia.ch | Notizie' },
        { url: 'https://www.tuttoitalia.ch/de/rss.xml', title: 'TuttoItalia.ch | Nachrichten' },
        { url: 'https://www.tuttoitalia.ch/fr/rss.xml', title: 'TuttoItalia.ch | Actualités' },
        { url: 'https://www.tuttoitalia.ch/en/rss.xml', title: 'TuttoItalia.ch | News' },
      ],
    },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning su <html>: gli script nel <head> mettono data-zona/data-theme prima di React
  return (
    <html lang="it" className={`${roboto.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        {/* Applica il tema scelto (chiaro/scuro) PRIMA del paint: niente flash.
            Se l'utente non ha scelto, decide il sistema (prefers-color-scheme). */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){try{var t=localStorage.getItem('tema');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();" }} />
        {/* Google Analytics + Ads/AdSense: solo preconnect qui. Il caricamento
            vero (gtag + adsbygoogle) avviene SOLO dopo il consenso cookie, in
            components/CookieConsent.tsx (env NEXT_PUBLIC_GA_ID / _ADSENSE_CLIENT). */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        {/* connessione anticipata alla piattaforma che serve i banner */}
        <link rel="preconnect" href="https://my.tuttoitalia.ch" />
        {/* stessa origine per le fetch CORS (geo zona, banner JSON): senza crossOrigin il
            browser non riusa la connessione anticipata sopra per le richieste fetch() */}
        <link rel="preconnect" href="https://my.tuttoitalia.ch" crossOrigin="anonymous" />
        {/* Zona del visitatore (fascia «Dalla tua regione») decisa PRIMA del paint */}
        <script dangerouslySetInnerHTML={{ __html: ZONA_HEAD_SCRIPT }} />
        {/* membro collegato gia' prima che la pagina si disegni: niente lampo di «Accedi» (lib/membro-head.ts) */}
        <script dangerouslySetInnerHTML={{ __html: MEMBRO_HEAD_SCRIPT }} />
        {/* Ripiego foto: se la versione ridotta di img.php non arriva (Hostpoint risponde 429
            quando una pagina d'archivio chiede decine di miniature non ancora in cache), si
            carica l'originale. Ascolto in cattura sul documento: prende anche le foto che
            falliscono prima che React sia pronto. */}
        <script dangerouslySetInnerHTML={{ __html: "document.addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG'||i.dataset.ripiego)return;var s=i.currentSrc||i.src||'';if(s.indexOf('/img.php?')<0)return;try{var u=new URL(s).searchParams.get('u');if(!u)return;i.dataset.ripiego='1';i.removeAttribute('srcset');i.removeAttribute('sizes');i.src=u;}catch(x){}},true);" }} />
        {/* preload dei pesi Cooper Hewitt più usati (titoli) per evitare il FOUT */}
        <link rel="preload" href="/fonts/CooperHewitt-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/CooperHewitt-Semibold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased">
        <TendineStrette />
        {/* Chi siamo per Google e i motori AI: testata, sito e ricerca interna (lib/schema.ts) */}
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(schemaSito())} />
        <LangSync />
        <ScrollInCima />
        {/* Banner a schermo intero "topscroll" all'apertura (components/Topscroll.tsx): esce
            solo se c'è una campagna sullo spazio "topscroll", al massimo una volta ogni 8 ore */}
        <Topscroll />
        {/* Leaderboard sopra la testata (components/BannerTop.tsx), spegnibile per pagina */}
        <BannerTop />
        <Header />
        <main className="min-h-[60vh]">{children}</main>
        <NewsletterSezione />
        <Footer />
        <CookieConsent />
        {/* clic sui link delle prevendite, contati nel gestionale */}
        <ContaBiglietti />
        {/* clic e ricerche nel calendario eventi e nelle schede, per il gestionale */}
        <TracciaEventi />
        {/* Notizie locali: card nascoste a chi non è nella zona scelta nel gestionale */}
        <ZoneNotizie />
      </body>
    </html>
  )
}
