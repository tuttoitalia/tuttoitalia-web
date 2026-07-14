/** @type {import('next').NextConfig} */
const nextConfig = {
  // Sito statico: esporta HTML/CSS/JS caricabili su Hostpoint (nessun server Node richiesto)
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // In export non c'è ottimizzazione immagini server-side: usiamo <img> normali con lazy loading
}
export default nextConfig
