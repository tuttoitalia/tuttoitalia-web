// Sitemap per Google News: solo gli articoli (non le lettere dei lettori) degli ultimi 2 giorni (regola di Google News),
// con titolo, lingua e data. Si rigenera a ogni aggiornamento del sito.
import { tuttiArticoli, eLettera } from '@/lib/content'

export const dynamic = 'force-static'

const B = 'https://www.tuttoitalia.ch'
const esc = (s: string) => s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]!))

export function GET() {
  const limite = Date.now() - 2 * 864e5
  const recenti = tuttiArticoli()
    .filter(a => !eLettera(a)) // le lettere dei lettori non sono notizie della redazione
    .filter(a => a.date && new Date(a.date).getTime() >= limite && new Date(a.date).getTime() <= Date.now() + 36e5)
    .slice(0, 1000)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${recenti.map(a => `<url><loc>${B}/news/${a.slug}</loc><news:news><news:publication><news:name>tuttoItalia.ch</news:name><news:language>${a.lang}</news:language></news:publication><news:publication_date>${new Date(a.date!).toISOString()}</news:publication_date><news:title>${esc(a.title)}</news:title></news:news></url>`).join('\n')}
</urlset>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
