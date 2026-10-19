// Foto (fr). Pagina vera: components/foto/PaginaFoto.tsx.
import PaginaFoto, { metadataFoto } from '@/components/foto/PaginaFoto'

export const metadata = metadataFoto('fr')

export default function Pagina() {
  return <PaginaFoto lang="fr" />
}
