// Foto (it). Pagina vera: components/foto/PaginaFoto.tsx (vale per tutte le lingue).
// Fino al 19.10.2026 si chiamava /gallerie (rinvio 301 in public/.htaccess).
import PaginaFoto, { metadataFoto } from '@/components/foto/PaginaFoto'

export const metadata = metadataFoto('it')

export default function Pagina() {
  return <PaginaFoto lang="it" />
}
