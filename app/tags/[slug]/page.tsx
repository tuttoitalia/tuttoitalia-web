import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { eventiPathL } from '@/lib/eventi-i18n'
import { tutteTag, tagBySlug, articoliByTag, linguaTag, tagIndicizzabile, tagInfo, tagCollegati, fmtData, leggiDi, diAutore, type Articolo, type Lang } from '@/lib/content'
import { stileFotoNonIngrandita, CENTRO } from '@/lib/foto-focus'
import BannerSlot from '@/components/BannerSlot'
import { imgProps } from '@/lib/img'
import { schemaRaccolta, ldJson } from '@/lib/schema'

export function generateStaticParams() {
  return tutteTag().map(t => ({ slug: t.slug }))
}



export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const tag = tagBySlug(slug)
  if (!tag) return { title: 'Argomento' }
  const tutti = articoliByTag(slug)
  // Stessa regola della sitemap e del gestionale (lib/content.ts: tagIndicizzabile).
  const indicizza = tagIndicizzabile(tag)
  const lang = linguaPagina(slug, tutti)
  const arts = tutti.filter(a => a.lang === lang)
  const foto = arts.find(a => a.image || a.thumb)
  const titolo = titoloPagina(slug, tag.name, lang)
  return {
    // il marchio lo aggiunge il template del layout ("| tuttoItalia.ch")
    title: titolo,
    // Descrizione unica per pagina: l'introduzione della redazione o quella costruita
    // dai dati (numero di articoli, anni, rubriche), non una frase uguale per tutti i tag.
    description: tagliaDescr(introPagina(slug, tag.name, lang, arts)),
    alternates: { canonical: `https://www.tuttoitalia.ch/tags/${slug}` },
    openGraph: { title: titolo, url: `https://www.tuttoitalia.ch/tags/${slug}`, type: 'website', ...(foto ? { images: [foto.image || foto.thumb!] } : {}) },
    // follow sempre: i link agli articoli devono essere seguiti comunque.
    robots: indicizza
      ? { index: true, follow: true, 'max-image-preview': 'large' }
      : { index: false, follow: true },
  }
}

// Lingua della pagina tag: quella fissa dei tag "artista + citta'", altrimenti la piu'
// frequente tra gli articoli (default it). Usata da metadati, pagina e dati strutturati.
function linguaPagina(slug: string, tagArts: Articolo[]): Lang {
  const conteggio = tagArts.reduce<Record<string, number>>((m, a) => { m[a.lang] = (m[a.lang] || 0) + 1; return m }, {})
  return linguaTag(slug) ?? ((Object.entries(conteggio).sort((a, b) => b[1] - a[1])[0]?.[0] as Lang) || 'it')
}
const TITOLO_TAG: Record<Lang, (n: string) => string> = {
  it: n => `${n}: notizie e articoli`, de: n => `${n}: News und Artikel`, fr: n => `${n} : actualités et articles`, en: n => `${n}: news and articles`,
}
const DESCR_TAG: Record<Lang, (n: string, k: number) => string> = {
  it: (n, k) => `${k === 1 ? "L'articolo" : `I ${k} articoli`} di tuttoItalia.ch su ${n}: notizie, eventi e approfondimenti per gli italiani in Svizzera.`,
  de: (n, k) => `${k === 1 ? 'Der Artikel' : `Die ${k} Artikel`} von tuttoItalia.ch über ${n}: News, Veranstaltungen und Hintergründe für Italiener in der Schweiz.`,
  fr: (n, k) => `${k === 1 ? "L'article" : `Les ${k} articles`} de tuttoItalia.ch sur ${n} : actualités, événements et analyses pour les Italiens de Suisse.`,
  en: (n, k) => `${k === 1 ? 'The article' : `The ${k} articles`} from tuttoItalia.ch about ${n}: news, events and features for Italians in Switzerland.`,
}

// Titolo: quello scritto dalla redazione (gestionale, pagina Tag) o "<tag>: notizie e articoli".
function titoloPagina(slug: string, nome: string, lang: Lang): string {
  return tagInfo(slug)?.titolo?.trim() || TITOLO_TAG[lang](nome)
}

// Introduzione della pagina tag: quella della redazione, altrimenti costruita dai dati
// della pagina (quanti articoli, in che anni, in quali rubriche, il piu' recente). Cosi'
// ogni pagina indicizzata ha un testo suo e non e' solo un elenco di link.
const rubrica = (a: Articolo) => (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
function introPagina(slug: string, nome: string, lang: Lang, arts: Articolo[]): string {
  const propria = tagInfo(slug)?.intro?.trim()
  if (propria) return propria
  const k = arts.length
  if (!k) return DESCR_TAG[lang](nome, 0)
  const anni = arts.map(a => (a.date || '').slice(0, 4)).filter(Boolean).sort()
  const [a1, a2] = [anni[0], anni[anni.length - 1]]
  const conta = new Map<string, number>()
  for (const a of arts) { const r = rubrica(a); if (r) conta.set(r, (conta.get(r) || 0) + 1) }
  const rub = [...conta.entries()].sort((x, y) => y[1] - x[1]).map(x => x[0]).slice(0, 2)
  const ultimo = arts[0]
  return INTRO_TAG[lang]({ nome, k, a1, a2, rub, ultimo: ultimo ? { titolo: ultimo.title, data: fmtData(ultimo.date, lang) } : null })
}
type DatiIntro = { nome: string; k: number; a1?: string; a2?: string; rub: string[]; ultimo: { titolo: string; data: string } | null }
const periodo = (d: DatiIntro, uno: string, due: [string, string]) => !d.a1 ? '' : d.a1 === d.a2 ? ` ${uno} ${d.a1}` : ` ${due[0]} ${d.a1} ${due[1]} ${d.a2}`
// Niente virgola a ridosso di e/und/et/and (regola di stile della redazione).
const INTRO_TAG: Record<Lang, (d: DatiIntro) => string> = {
  it: d => `Su ${d.nome} tuttoItalia.ch ha pubblicato ${d.k === 1 ? 'un articolo' : `${d.k} articoli`}${periodo(d, 'nel', ['dal', 'al'])}`
    + (d.rub.length === 1 ? `, soprattutto nella rubrica ${d.rub[0]}` : d.rub.length ? `, soprattutto nelle rubriche ${d.rub[0]} e ${d.rub[1]}` : '') + '.'
    + (d.ultimo && d.k > 1 ? ` Il più recente: «${d.ultimo.titolo}» (${d.ultimo.data}).` : ''),
  de: d => `Zu ${d.nome} hat tuttoItalia.ch ${d.k === 1 ? 'einen Artikel' : `${d.k} Artikel`} veröffentlicht${periodo(d, 'im Jahr', ['zwischen', 'und'])}`
    + (d.rub.length === 1 ? `, vor allem in der Rubrik ${d.rub[0]}` : d.rub.length ? `, vor allem in den Rubriken ${d.rub[0]} und ${d.rub[1]}` : '') + '.'
    + (d.ultimo && d.k > 1 ? ` Der neueste: «${d.ultimo.titolo}» (${d.ultimo.data}).` : ''),
  fr: d => `Sur ${d.nome} tuttoItalia.ch a publié ${d.k === 1 ? 'un article' : `${d.k} articles`}${periodo(d, 'en', ['entre', 'et'])}`
    + (d.rub.length === 1 ? `, surtout dans la rubrique ${d.rub[0]}` : d.rub.length ? `, surtout dans les rubriques ${d.rub[0]} et ${d.rub[1]}` : '') + '.'
    + (d.ultimo && d.k > 1 ? ` Le plus récent : « ${d.ultimo.titolo} » (${d.ultimo.data}).` : ''),
  en: d => `tuttoItalia.ch has published ${d.k === 1 ? 'one article' : `${d.k} articles`} about ${d.nome}${periodo(d, 'in', ['between', 'and'])}`
    + (d.rub.length === 1 ? `, mostly in the ${d.rub[0]} section` : d.rub.length ? `, mostly in the ${d.rub[0]} and ${d.rub[1]} sections` : '') + '.'
    + (d.ultimo && d.k > 1 ? ` The latest: “${d.ultimo.titolo}” (${d.ultimo.data}).` : ''),
}
// Meta description: frase intera entro 160 caratteri, se no taglio a parola con i puntini.
function tagliaDescr(t: string): string {
  if (t.length <= 160) return t
  const frase = t.slice(0, 161).match(/^.*[.!?](?=\s)/)?.[0]
  if (frase && frase.length >= 80) return frase
  return t.slice(0, 157).replace(/\s+\S*$/, '') + '…'
}
const COLLEGATI: Record<Lang, string> = {
  it: 'Argomenti collegati', de: 'Verwandte Themen', fr: 'Sujets liés', en: 'Related topics',
}

const ARTICOLI_SU: Record<Lang, string> = {
  it: 'Articoli su', de: 'Artikel über', fr: 'Articles sur', en: 'Articles about',
}

// Riga orizzontale "wide-post", come nelle pagine rubrica
function WideRow({ a, eager = false }: { a: Articolo; eager?: boolean }) {
  // foto grande originale (Cirano, 20.10.2026: niente copertine piccole sgranate); il gestionale sceglie il taglio sulla stessa foto
  const img = a.thumb || a.image
  return (
    <div className="grid md:grid-cols-2 gap-x-[29px] gap-y-4 items-center border-b border-line pb-8 md:pb-[45px] mt-8 md:mt-10">
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 768px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} className="w-full max-h-[350px] object-cover" style={stileFotoNonIngrandita(img === a.image ? a.focus_image : a.focus_thumb, { objectPosition: a.tag_pos || CENTRO })} />
        )}
      </Link>
      <div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {a.category_name && <span className="uppercase-cat">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
          {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
          <span className="meta-text">{fmtData(a.date, a.lang)}</span>
        </div>
        <Link href={`/news/${a.slug}`} className="block group">
          <h3 className="font-cooper font-semibold text-ink text-[20px] leading-6 sm:text-[24px] sm:leading-7 mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
          {a.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
        </Link>
        <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
      </div>
    </div>
  )
}

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tag = tagBySlug(slug)
  if (!tag) notFound()
  const tagArts = articoliByTag(slug)
  const lang = linguaPagina(slug, tagArts)
  // Una pagina tag non mischia le lingue: mostra solo gli articoli della lingua scelta.
  const arts = tagArts.filter(a => a.lang === lang)
  const primi = arts.slice(0, 4)
  const resto = arts.slice(4, 60)

  const url = `https://www.tuttoitalia.ch/tags/${slug}`
  const intro = introPagina(slug, tag.name, lang, arts)
  const titoloProprio = tagInfo(slug)?.titolo?.trim()
  // Link ad argomenti vicini solo sulle pagine che vanno a Google: sulle pagine sottili
  // (noindex) non servono e allungherebbero solo l'elenco dei link.
  const collegati = tagIndicizzabile(tag) ? tagCollegati(slug, arts) : []
  const HOME: Record<Lang, string> = { it: '/', de: '/de', fr: '/fr', en: '/en' }
  const ld = schemaRaccolta({
    nome: titoloPagina(slug, tag.name, lang), descrizione: intro, url, articoli: arts,
    lingua: { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }[lang],
    percorso: [{ nome: 'tuttoItalia.ch', url: `https://www.tuttoitalia.ch${HOME[lang]}` }, { nome: tag.name, url }],
  })

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      {/* Articoli a sinistra, banner in una colonna stretta a destra che resta ferma mentre si scorre
          (prima il banner occupava una fascia intera sopra gli articoli, 19.10.2026). Sul telefono
          il banner scende sotto i primi articoli, a meta' larghezza. */}
      <div className="container-tt lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:items-start">
      <div className="min-w-0">
        <div className="bordered-title !border-t-0 mt-6 flex-wrap">
          <h1 className="bt-heading text-[26px]">{titoloProprio || `${ARTICOLI_SU[lang]} ${tag.name}`}</h1>
        </div>
        {arts.length > 0 && (
          <p className="font-sans text-[16px] leading-[25px] text-corpo mt-4 max-w-[760px]">{intro}</p>
        )}
        {/* Tag sui concerti: la pagina di riferimento per "concerti italiani in Svizzera" e' il
            calendario (date e biglietti), non l'elenco degli articoli. Un solo indirizzo forte. */}
        {/concert|konzert/i.test(slug) && (
          <a href={eventiPathL(lang)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0a7343] px-5 py-2.5 font-sans font-semibold text-[15px] text-white hover:bg-[#085c36]">
            {({ it: 'Calendario dei concerti italiani in Svizzera: date e biglietti', de: 'Kalender der italienischen Konzerte in der Schweiz: Daten und Tickets', fr: 'Calendrier des concerts italiens en Suisse : dates et billets', en: 'Calendar of Italian concerts in Switzerland: dates and tickets' })[lang]} →
          </a>
        )}
        {collegati.length > 0 && (
          <div className="mt-5">
            <div className="meta-text mb-2">{COLLEGATI[lang]}</div>
            <div className="flex flex-wrap gap-2">
              {collegati.map(t => (
                <Link key={t.slug} href={`/tags/${t.slug}`}
                  className="inline-block font-sans text-[13px] leading-5 px-3 py-1 rounded-full border border-line text-corpo hover:border-primary hover:text-primary transition-colors">
                  {t.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo con questo argomento.</p>
        ) : (
          primi.map((a, i) => <WideRow key={a.id} a={a} eager={i === 0} />)
        )}
      </div>
      <aside className="mt-8 lg:mt-6 mx-auto max-w-[340px] lg:max-w-none lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
        <BannerSlot slot="tag-top" variant="sidebar" lang={lang} label="bottom" />
      </aside>
      </div>

      {arts.length > 4 && (
        <div className="bg-line py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot="tag-mid" variant="square" lang={lang} label="top" />
          </div>
        </div>
      )}

      {resto.length > 0 && (
        <div className="container-tt mb-14">
          {resto.map(a => <WideRow key={a.id} a={a} />)}
        </div>
      )}
    </div>
  )
}
