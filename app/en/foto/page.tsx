// Foto (en). Pagina vera: components/foto/PaginaFoto.tsx.
import PaginaFoto, { metadataFoto } from '@/components/foto/PaginaFoto'

export const metadata = metadataFoto('en')

export default function Pagina() {
  return <PaginaFoto lang="en" />
}
