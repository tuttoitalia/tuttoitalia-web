// Foto (de). Pagina vera: components/foto/PaginaFoto.tsx.
import PaginaFoto, { metadataFoto } from '@/components/foto/PaginaFoto'

export const metadata = metadataFoto('de')

export default function Pagina() {
  return <PaginaFoto lang="de" />
}
