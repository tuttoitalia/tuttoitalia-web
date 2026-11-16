// Pagina di un fotografo, in 4 lingue: /fotografi/<slug>, /de/fotografi/<slug>, /fr/..., /en/...
// Foto, bio, link (sito, Instagram, Facebook) e TUTTE le sue gallerie con tutte le foto, dalla piu'
// recente. I fotografi e le gallerie si gestiscono nel gestionale (Articoli > Fotografi e la pagina
// di ogni galleria); i dati arrivano da content/fotografi.json e content/articoli.json.
import '@/lib/primo-del-mese'
import type { Metadata } from 'next'
import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { fotografi, fotografoBySlug, fotografoPath, bioFotografo, luogoFotografo, comuneFotografo } from '@/lib/fotografi'
import { gallerieDelFotografo, galleriaArticolo } from '@/lib/foto'
import { tuttiArticoli } from '@/lib/content'
import { imgW, imgProps } from '@/lib/img'
import GrigliaFoto from '@/components/gallerie/GrigliaFoto'
import { altFoto, fuocoFoto } from '@/lib/foto-meta'

const B = 'https://www.tuttoitalia.ch'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const HL: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

const T: Record<Lang, { chi: string; fotografo: string; foto: string; gallerie: (n: number) => string; nessuna: string; titolo: (n: string) => string; desc: (n: string, g: number, f: number) => string; sito: string; esterno: string; articoli: string; eventi: string; tutte: string; vai: string; home: string }> = {
  it: { chi: 'Chi siamo', fotografo: 'Fotografo di tuttoItalia', foto: 'foto', gallerie: n => `${n} ${n === 1 ? 'galleria' : 'gallerie'}`, nessuna: 'Le gallerie arriveranno presto.', titolo: n => `${n}, fotografo: tutte le foto | TuttoItalia`, desc: (n, g, f) => `Tutte le foto di ${n} per TuttoItalia: ${f} foto in ${g} ${g === 1 ? 'galleria' : 'gallerie'} di concerti ed eventi italiani in Svizzera.`, sito: 'Sito', esterno: 'Fotografo', articoli: 'Articoli con le sue foto', eventi: 'Eventi fotografati', tutte: 'Tutte le foto', vai: 'Vai alla galleria', home: 'Home' },
  de: { chi: 'Über uns', fotografo: 'Fotograf von tuttoItalia', foto: 'Fotos', gallerie: n => `${n} ${n === 1 ? 'Galerie' : 'Galerien'}`, nessuna: 'Die Galerien folgen bald.', titolo: n => `${n}, Fotograf: alle Fotos | TuttoItalia`, desc: (n, g, f) => `Alle Fotos von ${n} für TuttoItalia: ${f} Fotos in ${g} ${g === 1 ? 'Galerie' : 'Galerien'} von italienischen Konzerten und Events in der Schweiz.`, sito: 'Website', esterno: 'Fotograf', articoli: 'Artikel mit seinen Fotos', eventi: 'Fotografierte Events', tutte: 'Alle Fotos', vai: 'Zur Galerie', home: 'Home' },
  fr: { chi: 'Qui sommes-nous', fotografo: 'Photographe de tuttoItalia', foto: 'photos', gallerie: n => `${n} ${n === 1 ? 'galerie' : 'galeries'}`, nessuna: 'Les galeries arrivent bientôt.', titolo: n => `${n}, photographe : toutes les photos | TuttoItalia`, desc: (n, g, f) => `Toutes les photos de ${n} pour TuttoItalia : ${f} photos dans ${g} ${g === 1 ? 'galerie' : 'galeries'} de concerts et d’événements italiens en Suisse.`, sito: 'Site', esterno: 'Photographe', articoli: 'Articles avec ses photos', eventi: 'Événements photographiés', tutte: 'Toutes les photos', vai: 'Voir la galerie', home: 'Accueil' },
  en: { chi: 'About us', fotografo: 'tuttoItalia photographer', foto: 'photos', gallerie: n => `${n} ${n === 1 ? 'gallery' : 'galleries'}`, nessuna: 'Galleries coming soon.', titolo: n => `${n}, photographer: all photos | TuttoItalia`, desc: (n, g, f) => `All photos by ${n} for TuttoItalia: ${f} photos in ${g} ${g === 1 ? 'gallery' : 'galleries'} of Italian concerts and events in Switzerland.`, sito: 'Website', esterno: 'Photographer', articoli: 'Articles with their photos', eventi: 'Events photographed', tutte: 'All photos', vai: 'Go to the gallery', home: 'Home' },
}

const dataL = (d: string | null, lang: Lang) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : '')

export const paramsFotografo = () => {
  const l = fotografi().map(f => ({ slug: f.slug }))
  return l.length ? l : [{ slug: 'nessuno' }] // export statico: almeno una pagina per rotta
}

export function linkFotografo(f: { sito: string | null; instagram: string | null; facebook: string | null; altro: string | null }, lang: Lang) {
  return [
    f.sito && { href: f.sito, label: T[lang].sito },
    f.instagram && { href: f.instagram, label: 'Instagram' },
    f.facebook && { href: f.facebook, label: 'Facebook' },
    f.altro && { href: f.altro, label: (() => { try { return new URL(f.altro).hostname.replace(/^www\./, '') } catch { return 'Link' } })() },
  ].filter(Boolean) as { href: string; label: string }[]
}

export function metadataFotografo(lang: Lang, slug: string): Metadata {
  const f = fotografoBySlug(slug)
  if (!f) return { robots: { index: false } }
  const gal = gallerieDelFotografo(slug, lang)
  const desc = bioFotografo(f, lang).slice(0, 160) || T[lang].desc(f.nome, gal.length, gal.reduce((n, g) => n + g.foto.length, 0))
  const languages: Record<string, string> = Object.fromEntries((['it', 'de', 'fr', 'en'] as Lang[]).map(l => [HL[l], `${B}${fotografoPath(slug, l)}`]))
  languages['x-default'] = `${B}${fotografoPath(slug, 'it')}`
  const img = f.foto || gal[0]?.foto[0]
  return {
    title: T[lang].titolo(f.nome), description: desc,
    alternates: { canonical: `${B}${fotografoPath(slug, lang)}`, languages },
    openGraph: { title: f.nome, description: desc, url: `${B}${fotografoPath(slug, lang)}`, type: 'profile', ...(img ? { images: [{ url: imgW(img, 1200) }] } : {}) },
  }
}

export default function PaginaFotografo({ lang, slug }: { lang: Lang; slug: string }) {
  const f = fotografoBySlug(slug)
  if (!f) notFound()
  const t = T[lang]
  const gal = gallerieDelFotografo(slug, lang)
  const totale = gal.reduce((n, g) => n + g.foto.length, 0)
  const bio = bioFotografo(f, lang)
  const link = linkFotografo(f, lang)
  const luogo = luogoFotografo(f, lang)
  const ruolo = f.esterno ? t.esterno : t.fotografo
  // articoli con le sue foto ma senza galleria (hanno solo la foto grande o la copertina)
  const articoli = tuttiArticoli().filter(a => a.lang === lang && (a.fotografi || []).includes(slug) && !galleriaArticolo(a).length)
    .sort((x, y) => (y.date || '').localeCompare(x.date || ''))
  const url =`${B}${fotografoPath(slug, lang)}`
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'ProfilePage', url, inLanguage: LOCALE[lang],
      mainEntity: {
        '@type': 'Person', name: f.nome, jobTitle: ruolo, url,
        ...(f.foto ? { image: f.foto } : {}), ...(bio ? { description: bio } : {}),
        ...(link.length ? { sameAs: link.map(l => l.href) } : {}),
        ...(luogo ? { workLocation: { '@type': 'Place', name: luogo, address: { '@type': 'PostalAddress', ...(comuneFotografo(f, lang) ? { addressLocality: comuneFotografo(f, lang) } : {}), ...(f.paese ? { addressCountry: f.paese } : {}) } } } : {}),
        ...(f.esterno ? {} : { worksFor: { '@type': 'NewsMediaOrganization', '@id': 'https://www.tuttoitalia.ch/#organization', name: 'tuttoItalia.ch', url: B } }),
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.home, item: lang === 'it' ? `${B}/` : `${B}/${lang}` },
        { '@type': 'ListItem', position: 2, name: t.chi, item: `${B}${PREF[lang]}/chi-siamo` },
        { '@type': 'ListItem', position: 3, name: f.nome, item: url },
      ],
    },
  ]

  return (
    <div className="container-tt py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav className="meta-text mb-4"><Link href={`${PREF[lang]}/chi-siamo`} className="hover:text-primary">‹ {t.chi}</Link></nav>
      <header className="flex flex-col sm:flex-row gap-5 sm:items-center max-w-[860px]">
        {f.foto && /* eslint-disable-next-line @next/next/no-img-element */
          <img {...imgProps(f.foto, '144px', [288])} alt={f.nome} className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover flex-none bg-line/50" />}
        <div className="min-w-0">
          <p className="font-sans text-[12px] font-semibold uppercase tracking-[.08em] text-primary">{ruolo}</p>
          <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[40px] sm:leading-[48px] mt-1">{f.nome}</h1>
          {luogo && <p className="font-sans text-[16px] text-corpo mt-1">{luogo}</p>}
          {gal.length > 0 && <p className="font-sans text-[16px] text-corpo mt-1">{t.gallerie(gal.length)} · {totale} {t.foto}</p>}
          {link.length > 0 && (
            <ul className="flex flex-wrap gap-2 mt-3">
              {link.map(l => (
                <li key={l.href}><a href={l.href} target="_blank" rel="noopener" className="inline-block rounded-full border border-line bg-card px-3 py-1.5 font-sans text-[14px] text-corpo hover:border-ink hover:text-ink">{l.label} ↗</a></li>
              ))}
            </ul>
          )}
        </div>
      </header>
      {bio && <p className="font-sans text-[17px] leading-7 text-corpo mt-5 max-w-[760px] whitespace-pre-line">{bio}</p>}

      {/* elenco degli eventi fotografati: un clic porta alle foto di quell'evento, piu' sotto */}
      {gal.length > 1 && (
        <>
          <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px] mt-10">{t.eventi}</h2>
          <ul className="mt-3 max-w-[860px] divide-y divide-line border-y border-line">
            {gal.map(g => (
              <li key={g.slug} className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <a href={`#${g.slug}`} className="font-sans text-[16px] text-ink hover:text-primary">{g.titolo}</a>
                <span className="font-sans text-[14px] text-meta">{[dataL(g.data, lang), `${g.foto.length} ${t.foto}`].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {articoli.length > 0 && (
        <>
          <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px] mt-10">{t.articoli}</h2>
          <ul className="mt-3 max-w-[860px] divide-y divide-line border-y border-line">
            {articoli.map(a => (
              <li key={a.slug} className="py-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <Link href={`/news/${a.slug}`} className="font-sans text-[16px] text-ink hover:text-primary">{a.title}</Link>
                <span className="font-sans text-[14px] text-meta">{dataL((a.date || '').slice(0, 10) || null, lang)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px] mt-10">{t.tutte}</h2>
      {!gal.length && !articoli.length && <p className="font-sans text-[16px] text-corpo mt-3">{t.nessuna}</p>}
      {gal.map(g => (
        <section key={g.slug} id={g.slug} className="mt-8 scroll-mt-40">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-cooper font-semibold text-ink text-[19px] sm:text-[21px] leading-snug">
              <Link href={`${PREF[lang]}/foto/${g.slug}`} className="hover:text-primary">{g.titolo}</Link>
            </h3>
            <p className="font-sans text-[14px] text-meta">{[dataL(g.data, lang), `${g.foto.length} ${t.foto}`].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="mt-3"><GrigliaFoto foto={g.foto} titolo={g.titolo} alts={g.foto.map(u => altFoto(u, lang))} fuochi={g.foto.map(fuocoFoto)} /></div>
          <Link href={`${PREF[lang]}/foto/${g.slug}`} className="inline-block font-sans text-[15px] font-semibold text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-2 hover:underline">{t.vai} ›</Link>
        </section>
      ))}
    </div>
  )
}
