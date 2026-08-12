/** @type {import('next').NextConfig} */
const nextConfig = {
  // Sito statico: esporta HTML/CSS/JS caricabili su Hostpoint (nessun server Node richiesto)
  output: 'export',
  // URL SENZA slash finale, identici al vecchio Webflow (/news/slug) per non
  // perdere lo storico SEO. L'.htaccess su Hostpoint serve i file .html.
  trailingSlash: false,
  images: { unoptimized: true },
  // In export non c'è ottimizzazione immagini server-side: usiamo <img> normali con lazy loading
}
export default nextConfig
