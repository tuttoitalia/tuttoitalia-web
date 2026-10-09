// Elenco dei tag del sito per il gestionale (my.tuttoitalia.ch): autocompletamento e
// avviso "quasi uguale a un tag esistente" nell'editor articoli. Serve anche i tag
// d'archivio (Webflow) che nel gestionale non ci sono. Le varianti unite (alias) non ci
// sono: hanno gia' un canonico. `idx` = la pagina va a Google (tagIndicizzabile, la
// stessa regola di <meta robots> e sitemap).
import { tutteTag, articoliByTag, linguaTag, tagIndicizzabile } from '@/lib/content'
import { SOGLIA_TAG_INDEX } from '@/lib/tag'

export const dynamic = 'force-static'

export function GET() {
  const tag = tutteTag().map(t => {
    const arts = articoliByTag(t.slug)
    const conta: Record<string, number> = {}
    for (const a of arts) conta[a.lang] = (conta[a.lang] || 0) + 1
    const lang = linguaTag(t.slug) ?? (Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || 'it')
    return { slug: t.slug, nome: t.name, n: arts.length, lang, idx: tagIndicizzabile(t) }
  }).filter(t => t.n > 0).sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome))
  return new Response(JSON.stringify({ soglia: SOGLIA_TAG_INDEX, tag }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
