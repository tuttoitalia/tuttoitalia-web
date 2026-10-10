import Link from 'next/link'
import { Fragment } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tutteCategorie, categoriaBySlug, articoliByCategoria, rubricheSorelle, leggiDi, diAutore, type Articolo, type Lang } from '@/lib/content'
import { larghezzaFotoPiccola, stileFotoNonIngrandita } from '@/lib/foto-focus'
import { LETTERE, EMAIL_LETTERE } from '@/lib/i18n'
import BannerSlot from '@/components/BannerSlot'
import { imgProps } from '@/lib/img'
import { schemaRaccolta, ldJson } from '@/lib/schema'
import TurismoGuida from '@/components/TurismoGuida'
import CaroselloLocandine from '@/components/CaroselloLocandine'
import { locandineCarosello } from '@/lib/eventi'

export function generateStaticParams() {
  return tutteCategorie().map(c => ({ slug: c.slug }))
}

const SITO = 'https://www.tuttoitalia.ch'

// La stessa rubrica esiste in quattro lingue e ognuna elenca i SUOI articoli
// (nessuno in comune, verificato). Ma tutte e quattro si presentavano con lo
// stesso <title> — "Sport" per /rubrica/sport, /rubrica/sport-french e
// /rubrica/sport-german — e senza description: Google le ha lette come copie e
// ne ha indicizzata una sola ("Pagina duplicata, canonica diversa", 54 pagine).
// Titolo e descrizione nella lingua della pagina, piu' l'hreflang che dichiara
// che sono versioni della stessa rubrica e non doppioni.
const CODA_TITOLO: Record<Lang, (n: string) => string> = {
  it: n => n,
  de: n => `${n} — Nachrichten auf Deutsch`,
  fr: n => `${n} — actualités en français`,
  en: n => `${n} — news in English`,
}
// Lettere dei lettori: descrizione e introduzione proprie (la formula "Tutte le
// notizie di ..." non regge con il nome di questa rubrica).
const lettereDi = (slug: string) => (Object.values(LETTERE).find(l => l.slug === slug) ? LETTERE : null)
const descrizioneDi = (slug: string, lang: Lang, nome: string) =>
  lettereDi(slug) ? LETTERE[lang].intro : DESCRIZIONE[lang](nome)

const DESCRIZIONE: Record<Lang, (n: string) => string> = {
  it: n => `Tutte le notizie di ${n} per gli italiani in Svizzera: articoli, approfondimenti e aggiornamenti da tuttoItalia.ch.`,
  de: n => `Alle Nachrichten aus ${n} für die italienische Gemeinschaft in der Schweiz: Artikel und Aktuelles von tuttoItalia.ch.`,
  fr: n => `Toute l'actualité ${n} pour la communauté italienne en Suisse : articles et mises à jour de tuttoItalia.ch.`,
  en: n => `All ${n} news for the Italian community in Switzerland: articles and updates from tuttoItalia.ch.`,
}

/**
 * Il nome pulito della rubrica: a database e' "Cinema (French)".
 * Si taglia PRIMA lo spazio finale: alcuni nomi arrivano come "Sport (French) "
 * e con l'ancora di fine riga la parentesi non veniva riconosciuta — il titolo
 * usciva "Sport (French) — actualités en français".
 */
const nomeRubrica = (name: string) => name.trim().replace(/\s*\(.*\)\s*$/, '').trim()

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) return { title: 'Rubrica', alternates: { canonical: `${SITO}/rubrica/${slug}` } }

  const nome = nomeRubrica(cat.name)
  const lang = cat.lang
  const sorelle = rubricheSorelle(slug)

  return {
    title: CODA_TITOLO[lang](nome),
    description: descrizioneDi(slug, lang, nome),
    alternates: {
      canonical: `${SITO}/rubrica/${slug}`,
      // Solo se la rubrica e' in tabella: un hreflang che accoppia rubriche
      // sbagliate fa piu' danno che non averlo.
      ...(sorelle
        ? {
            languages: {
              it: `${SITO}/rubrica/${sorelle.it}`,
              de: `${SITO}/rubrica/${sorelle.de}`,
              fr: `${SITO}/rubrica/${sorelle.fr}`,
              en: `${SITO}/rubrica/${sorelle.en}`,
              'x-default': `${SITO}/rubrica/${sorelle.it}`,
            },
          }
        : {}),
    },
    openGraph: {
      title: CODA_TITOLO[lang](nome),
      description: descrizioneDi(slug, lang, nome),
      url: `${SITO}/rubrica/${slug}`,
      type: 'website',
      siteName: 'tuttoItalia.ch',
      ...(() => { const f = articoliByCategoria(slug).find(a => a.lang === lang && (a.image || a.thumb)); return f ? { images: [f.image || f.thumb!] } : {} })(),
    },
  }
}

const ULTIME: Record<string, string> = {
  it: 'Ultime notizie', de: 'Neuesten Nachrichten', fr: 'Dernières nouvelles', en: 'Latest news',
}
const PROSSIMI: Record<string, string> = {
  it: 'Prossimi eventi italiani in Svizzera',
  de: 'Kommende italienische Veranstaltungen in der Schweiz',
  fr: 'Prochains événements italiens en Suisse',
  en: 'Upcoming Italian events in Switzerland',
}

// Tutte le rubriche (elenco lungo): altri spazi banner nel mosaico a due colonne, alternati a sinistra e a
// destra e distanziati di una decina di righe (circa uno schermo di scorrimento fra uno e l'altro), cosi'
// accompagnano la lettura senza invaderla. Si aggiungono solo se la lista e' abbastanza lunga da riempire
// le colonne accanto. 'i' = dopo quale notizia stanno nell'ordine del DOM (sul telefono, a colonna sola);
// 'pos' = cella nella griglia da md in su (come il banner esistente: col e riga di partenza, cinque righe).
// Sul telefono solo il primo: uno ogni quattordici notizie basta.
const BANNER_EXTRA = [
  { i: 20, min: 28, slot: 'rubrica-elenco-2', pos: 'md:col-start-1 md:row-start-[14] md:row-span-5', soloDesktop: false },
  { i: 35, min: 44, slot: 'rubrica-elenco-3', pos: 'md:col-start-2 md:row-start-[24] md:row-span-5', soloDesktop: true },
  { i: 50, min: 58, slot: 'rubrica-elenco-4', pos: 'md:col-start-1 md:row-start-[34] md:row-span-5', soloDesktop: true },
]

// Notizia di apertura: colonna sinistra in alto, accanto al banner della rubrica.
function Apertura({ a }: { a: Articolo }) {
  const img = a.image || a.thumb
  // Foto arrivata piccola (le lettere dei lettori): mai ingrandita oltre la sua larghezza
  // reale. Sta accanto al testo invece di occupare tutta la colonna.
  const piccola = img ? larghezzaFotoPiccola(img === a.image ? a.focus_image : a.focus_thumb) : null
  const testo = (
    <>
      <div className="flex items-center gap-1.5 flex-wrap">
        {a.category_name && (
          <span className="uppercase-cat">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>
        )}
        {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
      </div>
      <Link href={`/news/${a.slug}`} className="block group">
        <h3 className="font-cooper font-bold text-ink text-[24px] leading-7 sm:text-[32px] sm:leading-[38px] mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
        {a.subtitle && <p className="font-sans text-[16px] leading-[24px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
      </Link>
      <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
    </>
  )
  if (img && piccola) {
    return (
      <div className="sm:flex sm:gap-6 sm:items-start">
        <Link href={`/news/${a.slug}`} className="block zoom-foto shrink-0 max-w-full" style={{ width: piccola }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...imgProps(img, `${piccola}px`, [piccola])} alt={a.title} loading="eager" fetchPriority="high" className="w-full h-auto block" />
        </Link>
        <div className="mt-3 sm:mt-0 min-w-0">{testo}</div>
      </div>
    )
  }
  return (
    <div>
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 1024px) 860px, 100vw', [480, 640, 960, 1200, 1600])} alt={a.title} loading="eager" fetchPriority="high" className="w-full aspect-[16/9] object-cover" />
        )}
      </Link>
      <div className="mt-3">{testo}</div>
    </div>
  )
}

const nomeCat = (a: Articolo) => a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')

// Card della griglia (2-3 colonne): foto bassa, categoria, titolo. Niente sottotitolo ne' data.
function CardCompatta({ a }: { a: Articolo }) {
  const img = a.thumb || a.image
  return (
    <div className="flex flex-col">
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw', [320, 480, 640])} alt={a.title} loading="lazy" className="w-full aspect-[16/10] object-cover" style={stileFotoNonIngrandita(a.thumb ? a.focus_thumb : a.focus_image)} />
        )}
      </Link>
      <div className="mt-2.5 flex items-center gap-2 flex-wrap">
        {nomeCat(a) && <span className="uppercase-cat">{nomeCat(a)}</span>}
      </div>
      <Link href={`/news/${a.slug}`} className="block group mt-1">
        <h3 className="font-cooper font-semibold text-ink text-[18px] leading-[23px] line-clamp-3 group-hover:text-primary transition-colors">{a.title}</h3>
      </Link>
    </div>
  )
}

// Riga dell'elenco (2 colonne): miniatura a sinistra, titolo e "Leggi l'articolo" a destra (niente data).
function RigaElenco({ a }: { a: Articolo }) {
  const img = a.thumb || a.image
  return (
    <Link href={`/news/${a.slug}`} className="group flex gap-4 items-start py-4 border-b border-line">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...imgProps(img, '120px', [240])} alt="" loading="lazy" className="w-[104px] h-[70px] sm:w-[120px] sm:h-[80px] object-cover shrink-0 rounded-sm" />
      ) : <span className="w-[104px] h-[70px] sm:w-[120px] sm:h-[80px] shrink-0 rounded-sm bg-line" />}
      <span className="min-w-0">
        <span className="block font-cooper font-semibold text-ink text-[16px] leading-[21px] line-clamp-3 group-hover:text-primary transition-colors">{a.title}</span>
        {/* tutta la riga e' gia' un link: il "Leggi l'articolo" e' solo testo dentro il link (niente <a> annidati) */}
        <span className="leggi mt-1.5 inline-block group-hover:text-primary">{leggiDi(a)}</span>
      </span>
    </Link>
  )
}

export default async function RubricaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) notFound()
  // Filtro per lingua della rubrica: una pagina rubrica non mostra mai versioni di
  // altre lingue (difesa anche per slug rubrica non standard).
  const arts = articoliByCategoria(slug).filter(a => a.lang === cat.lang)
  const lang = cat.lang
  const nome = cat.name.replace(/\s*\([^)]*\)\s*$/, '')
  // Impaginazione compatta: la piu' recente grande, poi una griglia di card, poi
  // (dopo il banner) un elenco a due colonne con miniatura e titolo.
  const apertura = arts[0]
  const griglia = arts.slice(1, 7)
  const resto = arts.slice(7, 67)
  // Solo nella rubrica Eventi (nelle quattro lingue): locandine degli eventi media partner
  const locandine = ['eventi', 'veranstaltungen', 'evenements', 'events'].includes(slug) ? locandineCarosello() : []
  const HOME: Record<string, string> = { it: '/', de: '/de', fr: '/fr', en: '/en' }
  const ld = schemaRaccolta({
    nome: nome, descrizione: descrizioneDi(slug, lang, nome), url: `${SITO}/rubrica/${slug}`, articoli: arts,
    lingua: ({ it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' } as Record<string, string>)[lang],
    percorso: [{ nome: 'tuttoItalia.ch', url: `${SITO}${HOME[lang] || '/'}` }, { nome: nome, url: `${SITO}/rubrica/${slug}` }],
  })

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <div className="container-tt">
        {/* titolo rubrica + link eventi */}
        <div className="bordered-title !border-t-0 mt-6 flex-wrap">
          <h1 className="bt-heading text-[26px]">{nome}</h1>
          <a href="https://www.tuttoitalia.ch/eventi"
            className="font-cooper font-semibold text-[14px] text-ink underline underline-offset-2 hover:text-primary">
            {PROSSIMI[lang]}
          </a>
        </div>
        {/* Lettere dei lettori: in cima, cos'e' la rubrica e come scriverci */}
        {lettereDi(slug) && (
          <div className="mb-6 rounded-md border border-line bg-card px-5 py-4 font-sans text-[16px] leading-[24px] text-ink">
            <p>{LETTERE[lang].intro}</p>
            <p className="mt-2">
              {LETTERE[lang].scrivi}{' '}
              <a href={`mailto:${EMAIL_LETTERE}`} className="font-semibold text-primary underline underline-offset-2">{EMAIL_LETTERE}</a>.
            </p>
          </div>
        )}
        <div className="border-t-[1.5px] border-black pt-4">
          <h2 className="font-cooper font-bold text-[19px] leading-[22px] text-ink">{ULTIME[lang]}</h2>
        </div>

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo in questa rubrica.</p>
        ) : (
          <>
            {/* In alto: notizia di apertura a sinistra, banner della rubrica (piu' piccolo) a destra */}
            <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-x-[37px] gap-y-8 mt-8">
              {apertura && <Apertura a={apertura} />}
              <aside className="lg:pt-0">
                <BannerSlot slot={`rubrica-top`} variant="sidebar" lang={lang} label="bottom" />
              </aside>
            </div>
          </>
        )}
      </div>

      {/* ===== Guida stagionale al turismo in Italia (solo rubrica Turismo IT), sotto le notizie in alto ===== */}
      {slug === 'turismo' && <div className="mt-10"><TurismoGuida /></div>}

      {griglia.length > 0 && (
        <div className="container-tt">
          {/* grid-cols-1 anche sul telefono: senza, la colonna unica e' "auto" e il
              carosello delle locandine la allarga fino alla somma di tutte le locandine,
              cosi' l'intera pagina diventa larga ~1700px e il telefono la rimpicciolisce. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[29px] gap-y-9 mt-9 sm:grid-flow-dense">
            {griglia.map((a, i) => (
              <Fragment key={a.id}>
                <CardCompatta a={a} />
                {/* Rubrica Eventi: dopo la prima riga, il carosello delle locandine degli eventi media partner */}
                {i === 2 && locandine.length > 0 && (
                  <div className="col-span-full min-w-0"><CaroselloLocandine lang={lang} locandine={locandine} /></div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      {/* ===== Banner a metà lista (blocco grigio pieno come il sito storico) ===== */}
      {arts.length > 7 && (
        <div className="bg-line py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot={`rubrica-mid`} variant="square" lang={lang} label="top" />
          </div>
        </div>
      )}

      {resto.length > 0 && (
        <div className="container-tt mb-14 grid md:grid-cols-2 gap-x-[29px] md:grid-flow-dense">
          {resto.map((a, i) => (
            <Fragment key={a.id}>
              <RigaElenco a={a} />
              {/* Banner quadrato nella colonna destra, al posto di cinque righe (dalla quinta);
                  grid-flow-dense fa scorrere le notizie nella colonna sinistra accanto */}
              {i === 7 && resto.length >= 18 && (
                <div className="py-4 md:col-start-2 md:row-start-5 md:row-span-5">
                  <BannerSlot slot="rubrica-elenco" variant="sidebar" lang={lang} label="bottom" />
                </div>
              )}
              {BANNER_EXTRA.filter(b => b.i === i && resto.length >= b.min).map(b => (
                <div key={b.slot} className={`py-4 ${b.pos} ${b.soloDesktop ? 'hidden md:block' : ''}`}>
                  <BannerSlot slot={b.slot} variant="sidebar" lang={lang} label="bottom" lazy unico />
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      )}
    </div>
  )
}
