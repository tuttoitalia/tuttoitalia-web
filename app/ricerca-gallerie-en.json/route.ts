import { rispostaGallerie } from '@/lib/ricerca-gallerie'

export const dynamic = 'force-static'

export function GET() {
  return rispostaGallerie('en')
}
