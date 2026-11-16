// Pagina di una galleria fotografica, in 4 lingue: /foto/<slug>, /de/foto/<slug>, /fr/foto/<slug>,
// /en/foto/<slug>. Una per notizia (dagli articoli con galleria, slug dell'articolo nella sua lingua)
// piu' le gallerie del vecchio sito (solo italiano). Griglia di tutte le foto con lightbox, tag,
// link all'articolo o alla scheda evento. Dati strutturati ImageGallery con tutte le foto, luogo e data.
import '@/lib/primo-del-mese'
import type { Metadata } from 'next'
import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { pagineGallerieLingua, paginaGalleria, gallerieDelFotografo } from '@/lib/foto'
import { tagConPagina } from '@/lib/content'
import { eventiConArchivio } from '@/lib/eventi'
import { eventoPathL } from '@/lib/eventi-i18n'
import { imgW, imgProps } from '@/lib/img'
import { nomeCitta } from '@/lib/eventi-i18n'
import GrigliaFoto from '@/components/gallerie/GrigliaFoto'
import { altFoto, paroleFoto, fuocoFoto } from '@/lib/foto-meta'
import { fotografoBySlug, fotografoPath } from '@/lib/fotografi'
import { htmlPulito } from '@/lib/concorsi'
import { FUOCO_BASE } from '@/lib/fuoco'

/** Descrizione della galleria: HTML ripulito; il testo semplice protetto, con gli a capo come <br>. */
function descrizioneHtml(s: string): string {
  if (/<\/?[a-z][^>]*>/i.test(s)) return htmlPulito(s)
  return s.replace(/&(?![a-z]+;|#\d+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r?\n/g, '<br>')
}

const B = 'https://www.tuttoitalia.ch'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
const ARGOMENTI: Record<Lang, string> = { it: 'Argomenti', de: 'Themen', fr: 'Sujets', en: 'Topics' }
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const OG: Record<Lang, string> = { it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }
const HL: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

const T: Record<Lang, { tutte: string; foto: string; fotoDi: string; articolo: string; evento: string; ilServizio: string; lEvento: string; galleria: string; percorso: string; home: string; titolo: (t: string) => string; desc: (t: string, n: number, dove: string, quando: string) => string }> = {
  it: { tutte: 'Tutte le foto', foto: 'foto', fotoDi: 'foto di', articolo: 'Leggi l’articolo', evento: 'Vai alla scheda dell’evento', ilServizio: 'Il servizio', lEvento: 'Evento in calendario', galleria: 'Galleria fotografica', percorso: 'Percorso', home: 'Home', titolo: t => `${t}: le foto | TuttoItalia`, desc: (t, n, d, q) => `${n} foto: ${t}${d ? `, ${d}` : ''}${q ? `, ${q}` : ''}. Galleria fotografica di TuttoItalia.` },
  de: { tutte: 'Alle Fotos', foto: 'Fotos', fotoDi: 'Fotos von', articolo: 'Artikel lesen', evento: 'Zur Eventseite', ilServizio: 'Der Bericht', lEvento: 'Event im Kalender', galleria: 'Fotogalerie', percorso: 'Pfad', home: 'Home', titolo: t => `${t}: die Fotos | TuttoItalia`, desc: (t, n, d, q) => `${n} Fotos: ${t}${d ? `, ${d}` : ''}${q ? `, ${q}` : ''}. Fotogalerie von TuttoItalia.` },
  fr: { tutte: 'Toutes les photos', foto: 'photos', fotoDi: 'photos de', articolo: 'Lire l’article', evento: 'Voir la fiche de l’événement', ilServizio: 'Le reportage', lEvento: 'Événement au calendrier', galleria: 'Galerie photos', percorso: 'Chemin', home: 'Accueil', titolo: t => `${t} : les photos | TuttoItalia`, desc: (t, n, d, q) => `${n} photos : ${t}${d ? `, ${d}` : ''}${q ? `, ${q}` : ''}. Galerie photos de TuttoItalia.` },
  en: { tutte: 'All photos', foto: 'photos', fotoDi: 'photos by', articolo: 'Read the article', evento: 'Go to the event page', ilServizio: 'The story', lEvento: 'Event in the calendar', galleria: 'Photo gallery', percorso: 'Breadcrumb', home: 'Home', titolo: t => `${t}: the photos | TuttoItalia`, desc: (t, n, d, q) => `${n} photos: ${t}${d ? `, ${d}` : ''}${q ? `, ${q}` : ''}. TuttoItalia photo gallery.` },
}

// firma e riquadro del fotografo in fondo alla galleria
const F: Record<Lang, { fotoDi: string; e: string; fotografo: string; guarda: (n: string) => string; quante: (g: number, f: number) => string }> = {
  it: { fotoDi: 'Foto di', e: 'e', fotografo: 'Il fotografo', guarda: n => `Guarda tutte le foto del fotografo ${n}`, quante: (g, f) => `${f} foto in ${g} ${g === 1 ? 'galleria' : 'gallerie'}` },
  de: { fotoDi: 'Fotos von', e: 'und', fotografo: 'Der Fotograf', guarda: n => `Alle Fotos von ${n} ansehen`, quante: (g, f) => `${f} Fotos in ${g} ${g === 1 ? 'Galerie' : 'Galerien'}` },
  fr: { fotoDi: 'Photos de', e: 'et', fotografo: 'Le photographe', guarda: n => `Voir toutes les photos de ${n}`, quante: (g, f) => `${f} photos dans ${g} ${g === 1 ? 'galerie' : 'galeries'}` },
  en: { fotoDi: 'Photos by', e: 'and', fotografo: 'The photographer', guarda: n => `See all photos by ${n}`, quante: (g, f) => `${f} photos in ${g} ${g === 1 ? 'gallery' : 'galleries'}` },
}

const dataL = (d: string | null, lang: Lang) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : '')

export const paramsGalleria = (lang: Lang) => {
  const l = pagineGallerieLingua(lang).map(p => ({ slug: p.slug }))
  // export statico: almeno una pagina per rotta, anche se una lingua non avesse gallerie
  return l.length ? l : [{ slug: 'nessuna' }]
}

export function metadataGalleria(lang: Lang, slug: string): Metadata {
  const g = paginaGalleria(lang, slug)
  if (!g) return { robots: { index: false } }
  const t = T[lang]
  // gallerie senza articolo: titolo e meta description scritti con «Genera» nel gestionale, se ci sono
  const desc = g.seo?.meta || t.desc(g.titolo, g.foto.length, g.citta.join(', '), dataL(g.data, lang))
  const languages = Object.fromEntries(Object.entries(g.lingue).map(([l, p]) => [HL[l as Lang], `${B}${p}`]))
  if (g.lingue.it) languages['x-default'] = `${B}${g.lingue.it}`
  return {
    title: g.seo?.titolo ? `${g.seo.titolo} | TuttoItalia` : t.titolo(g.titolo), description: desc, keywords: g.tag.map(x => x.name),
    alternates: { canonical: `${B}${PREF[lang]}/foto/${g.slug}`, languages },
    openGraph: { title: g.titolo, description: desc, url: `${B}${PREF[lang]}/foto/${g.slug}`, type: 'article', locale: OG[lang], images: [{ url: imgW(g.foto[0], 1200) }] },
  }
}

export default function PaginaGalleria({ lang, slug }: { lang: Lang; slug: string }) {
  const g = paginaGalleria(lang, slug)
  if (!g) notFound()
  const t = T[lang]
  const url = `${B}${PREF[lang]}/foto/${g.slug}`
  const ev = g.eventoId ? eventiConArchivio().find(e => e.id === g.eventoId) : undefined
  const conPagina = tagConPagina()
  const alts = g.foto.map(u => altFoto(u, lang))
  const didascalia = (i: number) => alts[i] || [g.titolo, g.citta.join(', '), g.data?.slice(0, 4), `${t.foto} ${i + 1}`].filter(Boolean).join(', ')
  // parole chiave della galleria: tag dell'articolo + le piu' frequenti delle singole foto
  const conta = new Map<string, number>()
  for (const u of g.foto) for (const p of paroleFoto(u)) conta.set(p, (conta.get(p) || 0) + 1)
  const paroleGalleria = [...new Set([...g.tag.map(x => x.name), ...[...conta].sort((x, y) => y[1] - x[1]).map(([p]) => p)])].slice(0, 20)
  const luoghi = g.citta.map(c => ({ '@type': 'Place', name: c, address: { '@type': 'PostalAddress', addressLocality: c, addressCountry: 'CH' } }))
  // fotografi della galleria: dal registro (con la loro pagina) o il nome scritto nell'articolo
  const fotografiReg = g.fotografi.map(sl => fotografoBySlug(sl)).filter((x): x is NonNullable<typeof x> => !!x)
  const nomiFotografi = fotografiReg.length ? fotografiReg.map(x => x.nome).join(', ') : (g.fotografo || '')
  const autoreFoto = fotografiReg.length
    ? (fotografiReg.length === 1 ? { '@type': 'Person', name: fotografiReg[0].nome, url: `${B}${fotografoPath(g.fotografi[0], lang)}` } : fotografiReg.map((x, k) => ({ '@type': 'Person', name: x.nome, url: `${B}${fotografoPath(g.fotografi[k], lang)}` })))
    : g.fotografo ? { '@type': 'Person', name: g.fotografo } : null
  const crediti = nomiFotografi ? `${nomiFotografi} / tuttoItalia.ch` : 'tuttoItalia.ch'
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'ImageGallery', name: g.titolo, url, inLanguage: LOCALE[lang],
      description: t.desc(g.titolo, g.foto.length, g.citta.join(', '), dataL(g.data, lang)),
      ...(g.data ? { datePublished: g.data } : {}),
      ...(paroleGalleria.length ? { keywords: paroleGalleria.join(', ') } : {}),
      ...(luoghi.length ? { contentLocation: luoghi } : {}),
      ...(g.fotografi.length ? { author: g.fotografi.map(s => ({ '@type': 'Person', name: fotografoBySlug(s)!.nome, url: `${B}${fotografoPath(s, lang)}` })) } : g.fotografo ? { author: { '@type': 'Person', name: g.fotografo } } : {}),
      publisher: { '@type': 'NewsMediaOrganization', '@id': 'https://www.tuttoitalia.ch/#organization', name: 'tuttoItalia.ch', url: B },
      ...(g.articolo ? { isPartOf: { '@type': 'WebPage', '@id': `${B}${g.articolo}`, url: `${B}${g.articolo}` } } : {}),
      numberOfItems: g.foto.length,
      // ogni foto con autore (la pagina del fotografo, se e' nel registro), crediti, copyright e licenza:
      // Google Immagini mostra «Crediti» e il badge «Con licenza», le AI citano la fonte (28.10.2026)
      image: g.foto.slice(0, 100).map((f, i) => ({
        '@type': 'ImageObject', contentUrl: f, url: f, caption: didascalia(i), name: didascalia(i),
        ...(i === 0 ? { representativeOfPage: true } : {}),
        ...(paroleFoto(f).length ? { keywords: paroleFoto(f).join(', ') } : {}),
        // senza fotografo noto il creatore e' la redazione: Google segnala «Campo mancante creator» (30.10.2026)
        creator: autoreFoto || { '@type': 'Organization', '@id': 'https://www.tuttoitalia.ch/#organization', name: 'tuttoItalia.ch', url: B },
        creditText: crediti,
        copyrightNotice: `© ${(g.data || '').slice(0, 4) || new Date().getFullYear()} tuttoItalia.ch${nomiFotografi ? `, ${nomiFotografi}` : ''}`,
        copyrightHolder: { '@id': 'https://www.tuttoitalia.ch/#organization' },
        license: `${B}/condizioni`,
        acquireLicensePage: `${B}/contatti`,
        ...(g.data ? { datePublished: g.data } : {}),
        ...(luoghi.length ? { contentLocation: luoghi[0] } : {}),
      })),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.home, item: lang === 'it' ? `${B}/` : `${B}/${lang}` },
        { '@type': 'ListItem', position: 2, name: t.tutte, item: `${B}${PREF[lang]}/foto` },
        { '@type': 'ListItem', position: 3, name: g.titolo, item: url },
      ],
    },
  ]

  return (
    <div className="container-tt py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav aria-label={t.percorso} className="meta-text mb-4"><Link href={`${PREF[lang]}/foto`} className="hover:text-primary">‹ {t.tutte}</Link></nav>
      <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[40px] sm:leading-[48px]">{g.titolo}</h1>
      <p className="font-sans text-[16px] sm:text-[17px] text-corpo mt-2">
        {[dataL(g.data, lang), g.citta.join(', '), `${g.foto.length} ${t.foto}`, g.fotografo ? `${t.fotoDi} ${g.fotografo}` : null].filter(Boolean).join(' · ')}
      </p>
      {/* gallerie senza articolo (create nel gestionale): il testo di accompagnamento, tradotto nella lingua della pagina */}
      {/* dal 16.11.2026 passa sempre da descrizioneHtml, anche il testo semplice (i tag uscivano scritti) */}
      {!g.articolo && g.sottotitolo && (
        <div className="desc-galleria font-sans text-[17px] leading-7 text-corpo mt-4 max-w-[760px] [&_p]:mt-3 [&_p:first-child]:mt-0 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mt-3 [&_h2]:font-bold [&_h2]:text-ink [&_h2]:mt-4 [&_h3]:font-bold [&_h3]:text-ink [&_h3]:mt-4 [&_strong]:text-ink [&_a]:text-[#0a7343] dark:[&_a]:text-[rgb(var(--ev-verde))] [&_a]:underline [&_a]:underline-offset-2"
          dangerouslySetInnerHTML={{ __html: descrizioneHtml(g.sottotitolo) }} />
      )}
      {/* riquadri riassuntivi: l'articolo (sommario + link) e l'evento fotografato (data, luogo, scheda) */}
      {(g.articolo || ev) && (
        <div className={`grid gap-4 mt-6 ${g.articolo && ev ? 'md:grid-cols-2' : 'max-w-[760px]'}`}>
          {g.articolo && (
            <Link href={g.articolo} className="group flex gap-4 rounded-2xl border border-line bg-card p-4 hover:border-ink transition-colors">
              {g.copertina && /* eslint-disable-next-line @next/next/no-img-element */
                <img {...imgProps(g.copertina, '120px', [240])} alt="" loading="lazy" className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover flex-none bg-line/50" />}
              <div className="min-w-0">
                <p className="font-sans text-[12px] font-semibold uppercase tracking-[.08em] text-primary">{t.ilServizio}</p>
                {g.sottotitolo && <p className="font-sans text-[15px] leading-6 text-corpo mt-1 line-clamp-3">{g.sottotitolo}</p>}
                <p className="font-sans text-[15px] font-semibold text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-2 group-hover:underline">{t.articolo} ›</p>
              </div>
            </Link>
          )}
          {ev && (
            <Link href={eventoPathL(ev.slug, lang)} className="group flex gap-4 rounded-2xl border border-line bg-card p-4 hover:border-ink transition-colors">
              {ev.image && /* eslint-disable-next-line @next/next/no-img-element */
                <img {...imgProps(ev.image, '120px', [240])} alt="" loading="lazy" className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover flex-none bg-line/50" />}
              <div className="min-w-0">
                <p className="font-sans text-[12px] font-semibold uppercase tracking-[.08em] text-primary">{t.lEvento}</p>
                <p className="font-cooper font-semibold text-ink text-[17px] leading-snug mt-1">{ev.title}</p>
                <p className="font-sans text-[14px] text-corpo mt-1">{[dataL(ev.date, lang), ev.venue, ev.city ? nomeCitta(ev.city, lang) : null].filter(Boolean).join(' · ')}</p>
                <p className="font-sans text-[15px] font-semibold text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-2 group-hover:underline">{t.evento} ›</p>
              </div>
            </Link>
          )}
        </div>
      )}
      {g.tag.length > 0 && (
        // come gli argomenti degli articoli sul telefono (Cirano, 16.11.2026): titoletto col filetto rosso, link sottolineati in rosso
        <div className="mt-7 max-w-[900px]">
          <div className="mb-3 border-l-[3px] border-primary pl-2.5 font-sans text-[12px] font-bold uppercase tracking-[.14em] text-ink">{ARGOMENTI[lang]}</div>
          <p className="m-0 font-sans text-[15px] leading-[2]">
            {g.tag.map((x, i) => (
              <span key={x.name}>
                {i > 0 && <span className="mx-1.5 text-meta" aria-hidden>·</span>}
                <Link href={x.slug && conPagina.has(x.slug) ? `/tags/${x.slug}` : `${PREF[lang]}/foto?q=${encodeURIComponent(x.name)}`}
                  className="font-bold text-ink underline decoration-primary decoration-2 underline-offset-[5px] hover:text-primary">{x.name}</Link>
              </span>
            ))}
          </p>
        </div>
      )}
      <div className="mt-6"><GrigliaFoto foto={g.foto} titolo={g.titolo} alts={alts} fuochi={g.foto.map(fuocoFoto)} /></div>
      {/* chi ha scattato le foto: firma sotto la griglia + riquadro con le altre foto del fotografo */}
      {g.fotografi.length > 0 && (
        <div className="mt-6">
          <p className="font-sans text-[16px] text-corpo">
            {F[lang].fotoDi}{' '}
            {g.fotografi.map((s, i) => {
              const f = fotografoBySlug(s)!
              return <span key={s}>{i > 0 ? (i === g.fotografi.length - 1 ? ` ${F[lang].e} ` : ', ') : ''}<Link href={fotografoPath(s, lang)} className="font-semibold text-ink hover:text-primary underline decoration-line underline-offset-4">{f.nome}</Link></span>
            })}
          </p>
          <div className="grid gap-4 mt-4 md:grid-cols-2">
            {g.fotografi.map(s => {
              const f = fotografoBySlug(s)!
              const altre = gallerieDelFotografo(s, lang).filter(x => x.slug !== g.slug)
              const miniature = [...altre.flatMap(x => x.foto.slice(0, 2)), ...g.foto].slice(0, 6)
              const totale = altre.reduce((n, x) => n + x.foto.length, g.foto.length)
              return (
                <Link key={s} href={fotografoPath(s, lang)} className="group block rounded-2xl border border-line bg-card p-4 hover:border-ink transition-colors">
                  <div className="flex items-center gap-3">
                    {f.foto && /* eslint-disable-next-line @next/next/no-img-element */
                      <img {...imgProps(f.foto, '48px', [96])} alt="" loading="lazy" className="w-12 h-12 rounded-full object-cover flex-none bg-line/50" />}
                    <div className="min-w-0">
                      <p className="font-sans text-[12px] font-semibold uppercase tracking-[.08em] text-primary">{F[lang].fotografo}</p>
                      <p className="font-cooper font-semibold text-ink text-[17px] leading-snug">{F[lang].guarda(f.nome)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 mt-3">
                    {miniature.map((u, i) => /* eslint-disable-next-line @next/next/no-img-element */
                      <img key={`${u}-${i}`} {...imgProps(u, '80px', [160])} alt="" loading="lazy" style={{ objectPosition: fuocoFoto(u) || FUOCO_BASE }} className="aspect-square w-full rounded-md object-cover bg-line/50" />)}
                  </div>
                  <p className="font-sans text-[15px] font-semibold text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-3 group-hover:underline">
                    {F[lang].quante(altre.length + 1, totale)} ›
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
