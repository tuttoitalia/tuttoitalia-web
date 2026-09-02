/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cartella di build isolabile: se NEXT_DIST_DIR è impostata (es. build di deploy mentre
  // un dev server gira in parallelo) si usa quella, così non si tocca la cache .next del dev.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Sito statico: esporta HTML/CSS/JS caricabili su Hostpoint (nessun server Node richiesto)
  output: 'export',
  // URL SENZA slash finale, identici al vecchio Webflow (/news/slug) per non
  // perdere lo storico SEO. L'.htaccess su Hostpoint serve i file .html.
  trailingSlash: false,
  images: { unoptimized: true },
  // In export non c'è ottimizzazione immagini server-side: usiamo <img> normali con lazy loading
}
export default nextConfig
