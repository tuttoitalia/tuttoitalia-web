// Pagine create nella Regia del sito (gestionale: Regia del sito > Menu e pagine), 22.10.2026.
// Indirizzo /pagina/<slug> in tutte le lingue (/de/pagina/<slug>, ...). Testo semplice: un paragrafo
// per blocco separato da una riga vuota, «## » all'inizio della riga = titoletto. Niente HTML: il
// testo arriva dal gestionale e si mostra cosi' com'e', senza rischi.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { pagineNuove, paginaNuova } from '@/lib/impostazioni'

const B = 'https://www.tuttoitalia.ch'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
const HL: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

const titoloDi = (p: { titolo: Partial<Record<Lang, string>> }, lang: Lang) => p.titolo[lang] || p.titolo.it || ''
const testoDi = (p: { testo: Partial<Record<Lang, string>> }, lang: Lang) => p.testo[lang] || p.testo.it || ''

export const paramsPaginaNuova = () => {
  const l = pagineNuove().map(p => ({ slug: p.slug }))
  return l.length ? l : [{ slug: 'nessuna' }] // export statico: almeno una pagina per rotta
}

export function metadataPaginaNuova(lang: Lang, slug: string): Metadata {
  const p = paginaNuova(slug)
  if (!p) return { robots: { index: false } }
  const desc = testoDi(p, lang).replace(/^##\s*/gm, '').replace(/\s+/g, ' ').trim().slice(0, 160)
  const languages: Record<string, string> = Object.fromEntries((['it', 'de', 'fr', 'en'] as Lang[]).map(l => [HL[l], `${B}${PREF[l]}/pagina/${slug}`]))
  languages['x-default'] = `${B}/pagina/${slug}`
  return {
    title: `${titoloDi(p, lang)} | TuttoItalia`, description: desc,
    alternates: { canonical: `${B}${PREF[lang]}/pagina/${slug}`, languages },
  }
}

export default function PaginaNuova({ lang, slug }: { lang: Lang; slug: string }) {
  const p = paginaNuova(slug)
  if (!p) notFound()
  const blocchi = testoDi(p, lang).replace(/\r/g, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean)
  return (
    <div className="container-tt py-10">
      <div className="max-w-[760px] mx-auto">
        <h1 className="font-cooper font-bold text-ink text-[32px] leading-10 sm:text-[42px] sm:leading-[50px]">{titoloDi(p, lang)}</h1>
        <div className="article-body mt-6">
          {blocchi.map((b, i) => b.startsWith('## ')
            ? <h2 key={i}>{b.slice(3).trim()}</h2>
            : <p key={i} className="whitespace-pre-line">{b}</p>)}
        </div>
      </div>
    </div>
  )
}
