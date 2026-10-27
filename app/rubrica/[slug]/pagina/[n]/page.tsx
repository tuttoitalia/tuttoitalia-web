import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { categoriaBySlug } from '@/lib/content'
import { schemaRaccolta, ldJson } from '@/lib/schema'
import { elencoPagina, hrefPagina, numeroPagine, pagineExtra } from '@/lib/rubrica-pagine'
import ElencoMosaico from '@/components/rubrica/ElencoMosaico'
import PaginazioneRubrica from '@/components/rubrica/PaginazioneRubrica'
import {
  SITO, CODA_TITOLO, TESTI_PAGINA, HOME_LINGUA, LINGUA_LD,
  nomeRubrica, nomeConPagina, voceDiPagina, periodoDi,
} from '@/components/rubrica/testi'

// Pagine successive di una rubrica: /rubrica/<slug>/pagina/<n>, con n da 2 in su.
// Solo l'elenco a due colonne con il suo mosaico di banner, dalle notizie piu' recenti alle piu'
// vecchie (la pagina 1 e' /rubrica/<slug>, con l'apertura e la griglia). Export statico: le pagine
// esistono solo per le coppie rubrica/numero che hanno notizie, tutto il resto e' 404.
export const dynamicParams = false

// Con output: export una rotta dinamica non puo' restare senza pagine: se nessuna rubrica supera
// la prima (succede nell'edizione estera, che mostra meno notizie) si genera un solo indirizzo
// segnaposto, che risponde 404, non va negli indici e non e' in sitemap (come in speciale e lavoro).
const SEGNAPOSTO = { slug: 'nessuna-rubrica', n: '2' }

export function generateStaticParams() {
  const pagine = pagineExtra().map(({ slug, n }) => ({ slug, n: String(n) }))
  return pagine.length ? pagine : [SEGNAPOSTO]
}

type Params = { slug: string; n: string }

/** Rubrica, numero e notizie della pagina; null se la pagina non esiste (numero non intero, fuori intervallo). */
function paginaDi({ slug, n: testo }: Params) {
  const cat = categoriaBySlug(slug)
  if (!cat || !/^\d+$/.test(testo)) return null
  const n = Number(testo)
  const totale = numeroPagine(slug)
  if (n < 2 || n > totale) return null
  const articoli = elencoPagina(slug, n)
  if (articoli.length === 0) return null
  return { cat, n, totale, articoli, lang: cat.lang, nome: nomeRubrica(cat.name, slug) }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = paginaDi(await params)
  if (!p) return { title: 'Rubrica', robots: { index: false, follow: false } }
  const { n, totale, articoli, lang, nome } = p
  const slug = p.cat.slug
  const t = TESTI_PAGINA[lang]
  const titolo = CODA_TITOLO[lang](nomeConPagina(nome, lang, n))
  const descrizione = t.descrizione(nome, n, totale, periodoDi(articoli, lang))
  const url = `${SITO}${hrefPagina(slug, n)}`
  const foto = articoli.find(a => a.image || a.thumb)
  return {
    title: titolo,
    description: descrizione,
    // Il canonical e' la pagina stessa (mai la prima, altrimenti Google scarterebbe l'archivio).
    // Niente hreflang: le pagine successive non hanno un equivalente certo nelle altre lingue.
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    // Precedente: la pagina 2 punta alla prima (/rubrica/<slug>), le altre alla pagina n-1.
    pagination: {
      previous: `${SITO}${hrefPagina(slug, n - 1)}`,
      next: n < totale ? `${SITO}${hrefPagina(slug, n + 1)}` : null,
    },
    openGraph: {
      title: titolo,
      description: descrizione,
      url,
      type: 'website',
      siteName: 'tuttoItalia.ch',
      ...(foto ? { images: [foto.image || foto.thumb!] } : {}),
    },
  }
}

export default async function RubricaPaginaN({ params }: { params: Promise<Params> }) {
  const p = paginaDi(await params)
  if (!p) notFound()
  const { cat, n, totale, articoli, lang, nome } = p
  const slug = cat.slug
  const t = TESTI_PAGINA[lang]
  const url = `${SITO}${hrefPagina(slug, n)}`
  const periodo = periodoDi(articoli, lang)
  const ld = schemaRaccolta({
    nome: nomeConPagina(nome, lang, n),
    descrizione: t.descrizione(nome, n, totale, periodo),
    url,
    articoli,
    lingua: LINGUA_LD[lang],
    percorso: [
      { nome: 'tuttoItalia.ch', url: `${SITO}${HOME_LINGUA[lang]}` },
      { nome, url: `${SITO}${hrefPagina(slug, 1)}` },
      { nome: voceDiPagina(lang, n), url },
    ],
  })

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <div className="container-tt">
        {/* Percorso: Home, rubrica, pagina corrente (non cliccabile) */}
        <nav aria-label={t.percorso} className="meta-text mt-6 pb-3">
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <li><Link href={HOME_LINGUA[lang]} className="hover:text-primary hover:underline underline-offset-2">{t.home}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={hrefPagina(slug, 1)} className="hover:text-primary hover:underline underline-offset-2">{nome}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{voceDiPagina(lang, n)}</li>
          </ol>
        </nav>
        <div className="bordered-title flex-wrap">
          <h1 className="bt-heading text-[26px]">
            {nome}<span className="font-semibold text-meta">, {t.paginaDi(n, totale)}</span>
          </h1>
        </div>
        {periodo && <p className="meta-text -mt-3 mb-2">{periodo.charAt(0).toUpperCase() + periodo.slice(1)}</p>}
      </div>

      {/* Elenco a due colonne con il mosaico di banner (lo stesso componente della pagina 1).
          La chiave rimonta i banner quando si passa da una pagina all'altra senza ricaricare. */}
      <ElencoMosaico key={n} articoli={articoli} lang={lang} />

      <PaginazioneRubrica slug={slug} corrente={n} totale={totale} lang={lang} />
    </div>
  )
}
