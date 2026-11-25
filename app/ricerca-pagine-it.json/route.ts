import { rispostaPagine } from '@/lib/ricerca-pagine'

export const dynamic = 'force-static'

export function GET() {
  return rispostaPagine('it')
}
