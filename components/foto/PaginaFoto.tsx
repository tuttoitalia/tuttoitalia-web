// Pagina "Foto" in 4 lingue (/foto, /de/foto, /fr/foto, /en/foto): tutte le gallerie fotografiche
// di TuttoItalia, una per notizia. Numeri in testata, filtro per anno, ricerca, tag, città.
// Per motori di ricerca e assistenti AI: CollectionPage con ItemList di ImageGallery (luogo, data,
// parole chiave), BreadcrumbList, FAQ visibili con dati strutturati, hreflang fra le 4 lingue.
import type { Metadata } from 'next'
import type { Lang } from '@/lib/i18n'
import { tutteLeFoto, numeriFoto } from '@/lib/foto'
import ElencoFoto, { type TestiElenco } from '@/components/foto/ElencoFoto'
import FaqSezione from '@/components/FaqSezione'

const B = 'https://www.tuttoitalia.ch'
const PERCORSO: Record<Lang, string> = { it: '/foto', de: '/de/foto', fr: '/fr/foto', en: '/en/foto' }
const HREF = { 'it-CH': `${B}/foto`, 'de-CH': `${B}/de/foto`, 'fr-CH': `${B}/fr/foto`, en: `${B}/en/foto`, 'x-default': `${B}/foto` }
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const OG: Record<Lang, string> = { it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }
const n = (x: number, lang: Lang) => x.toLocaleString(LOCALE[lang])

const T: Record<Lang, {
  h1: string; title: string; desc: (g: string, f: string, c: string) => string; intro: string
  gallerie: string; citta: string; foto: string; home: string
  faqTitolo: string; faq: (g: string, f: string, c: string, anni: string) => { d: string; r: string }[]
  elenco: TestiElenco
}> = {
  it: {
    h1: 'Foto', title: 'Foto degli eventi italiani in Svizzera: tutte le gallerie | TuttoItalia',
    desc: (g, f, c) => `${g} gallerie e ${f} foto di concerti, spettacoli e serate italiane in ${c} città svizzere: Zurigo, Basilea, Lugano, Ginevra e altre. Cerca per artista, città o anno.`,
    intro: 'Tutte le gallerie fotografiche di TuttoItalia: concerti, spettacoli e serate della comunità italiana in Svizzera.',
    gallerie: 'gallerie di eventi', citta: 'città in Svizzera', foto: 'foto pubblicate', home: 'Home',
    faqTitolo: 'Domande frequenti',
    faq: (g, f, c, anni) => [
      { d: 'Dove trovo le foto dei concerti italiani in Svizzera?', r: `Su TuttoItalia, in questa pagina: ${g} gallerie con ${f} foto scattate a concerti, spettacoli e feste italiane in ${c} città svizzere. Ogni galleria porta all'articolo con tutte le foto.` },
      { d: 'Come cerco le foto di un artista o di una città?', r: 'Scrivi il nome dell’artista, del locale o della città nella casella di ricerca, oppure scegli un anno con i bottoni. Toccando un tag vedi tutte le gallerie con quell’argomento.' },
      { d: 'Di quali anni sono le foto?', r: `Le gallerie coprono questi anni: ${anni}. Le nuove foto arrivano a ogni evento seguito dalla redazione.` },
    ],
    elenco: { cerca: 'Cerca: artista, evento, città, anno…', cercaLabel: 'Cerca una galleria', tutti: 'Tutti gli anni', una: '1 galleria', molte: '{n} gallerie', nessuna: 'Nessuna galleria trovata', nessunaSub: 'Prova con un’altra parola, per esempio il nome dell’artista o la città.', altre: 'Mostra altre gallerie', foto: 'foto', filtroAnno: 'Filtra per anno', locale: 'it-CH', tutteFoto: 'Mostra tutte le foto', altreFoto: 'Altre foto', apri: 'Apri la galleria', nascoste: 'Ci sono altre {n} gallerie con meno di 10 foto.', indietro: 'Torna indietro', gallerie: 'Gallerie fotografiche', articoli: 'Articoli', articolo: 'Articolo', conGalleria: 'con galleria · {n} foto', altriArticoli: 'Mostra altri articoli', fuoriAnno: 'Nel {anno} non ci sono gallerie con questa parola: ecco quelle di tutti gli anni.', togliAnno: 'Togli il filtro {anno}', cancella: 'Cancella la ricerca', vediTutte: 'Vedi tutte' },
  },
  de: {
    h1: 'Fotos', title: 'Fotos italienischer Events in der Schweiz: alle Galerien | TuttoItalia',
    desc: (g, f, c) => `${g} Galerien und ${f} Fotos von italienischen Konzerten, Shows und Abenden in ${c} Schweizer Städten: Zürich, Basel, Lugano, Genf und mehr. Suche nach Künstler, Stadt oder Jahr.`,
    intro: 'Alle Fotogalerien von TuttoItalia: Konzerte, Shows und Abende der italienischen Gemeinschaft in der Schweiz.',
    gallerie: 'Event-Galerien', citta: 'Städte in der Schweiz', foto: 'veröffentlichte Fotos', home: 'Home',
    faqTitolo: 'Häufige Fragen',
    faq: (g, f, c, anni) => [
      { d: 'Wo finde ich Fotos von italienischen Konzerten in der Schweiz?', r: `Auf TuttoItalia, auf dieser Seite: ${g} Galerien mit ${f} Fotos von italienischen Konzerten, Shows und Festen in ${c} Schweizer Städten. Jede Galerie führt zum Artikel mit allen Fotos.` },
      { d: 'Wie suche ich Fotos eines Künstlers oder einer Stadt?', r: 'Gib den Namen des Künstlers, des Lokals oder der Stadt ins Suchfeld ein oder wähle ein Jahr mit den Knöpfen. Ein Klick auf ein Schlagwort zeigt alle Galerien zu diesem Thema.' },
      { d: 'Aus welchen Jahren sind die Fotos?', r: `Die Galerien umfassen diese Jahre: ${anni}. Neue Fotos kommen bei jedem Event dazu, das die Redaktion begleitet.` },
    ],
    elenco: { cerca: 'Suche: Künstler, Event, Stadt, Jahr…', cercaLabel: 'Galerie suchen', tutti: 'Alle Jahre', una: '1 Galerie', molte: '{n} Galerien', nessuna: 'Keine Galerie gefunden', nessunaSub: 'Versuch es mit einem anderen Wort, zum Beispiel dem Namen des Künstlers oder der Stadt.', altre: 'Weitere Galerien', foto: 'Fotos', filtroAnno: 'Nach Jahr filtern', locale: 'de-CH', tutteFoto: 'Alle Fotos zeigen', altreFoto: 'Weitere Fotos', apri: 'Galerie öffnen', nascoste: 'Es gibt noch {n} Galerien mit weniger als 10 Fotos.', indietro: 'Zurück', gallerie: 'Fotogalerien', articoli: 'Artikel', articolo: 'Artikel', conGalleria: 'mit Galerie · {n} Fotos', altriArticoli: 'Weitere Artikel', fuoriAnno: 'Im Jahr {anno} gibt es keine Galerie mit diesem Wort. Hier sind die Galerien aller Jahre.', togliAnno: 'Filter {anno} entfernen', cancella: 'Suche löschen', vediTutte: 'Alle ansehen' },
  },
  fr: {
    h1: 'Photos', title: 'Photos des événements italiens en Suisse : toutes les galeries | TuttoItalia',
    desc: (g, f, c) => `${g} galeries et ${f} photos de concerts, spectacles et soirées italiennes dans ${c} villes suisses : Zurich, Bâle, Lugano, Genève et d’autres. Recherche par artiste, ville ou année.`,
    intro: 'Toutes les galeries photos de TuttoItalia : concerts, spectacles et soirées de la communauté italienne en Suisse.',
    gallerie: 'galeries d’événements', citta: 'villes en Suisse', foto: 'photos publiées', home: 'Accueil',
    faqTitolo: 'Questions fréquentes',
    faq: (g, f, c, anni) => [
      { d: 'Où trouver les photos des concerts italiens en Suisse ?', r: `Sur TuttoItalia, sur cette page : ${g} galeries avec ${f} photos de concerts, spectacles et fêtes italiennes dans ${c} villes suisses. Chaque galerie mène à l’article avec toutes les photos.` },
      { d: 'Comment chercher les photos d’un artiste ou d’une ville ?', r: 'Écris le nom de l’artiste, du lieu ou de la ville dans le champ de recherche, ou choisis une année avec les boutons. Un clic sur un mot-clé montre toutes les galeries sur ce sujet.' },
      { d: 'De quelles années sont les photos ?', r: `Les galeries couvrent ces années : ${anni}. De nouvelles photos arrivent à chaque événement suivi par la rédaction.` },
    ],
    elenco: { cerca: 'Recherche : artiste, événement, ville, année…', cercaLabel: 'Chercher une galerie', tutti: 'Toutes les années', una: '1 galerie', molte: '{n} galeries', nessuna: 'Aucune galerie trouvée', nessunaSub: 'Essaie un autre mot, par exemple le nom de l’artiste ou la ville.', altre: 'Plus de galeries', foto: 'photos', filtroAnno: 'Filtrer par année', locale: 'fr-CH', tutteFoto: 'Afficher toutes les photos', altreFoto: 'Autres photos', apri: 'Ouvrir la galerie', nascoste: 'Il y a encore {n} galeries de moins de 10 photos.', indietro: 'Retour', gallerie: 'Galeries photos', articoli: 'Articles', articolo: 'Article', conGalleria: 'avec galerie · {n} photos', altriArticoli: 'Plus d’articles', fuoriAnno: 'Aucune galerie avec ce mot en {anno} : voici celles de toutes les années.', togliAnno: 'Retirer le filtre {anno}', cancella: 'Effacer la recherche', vediTutte: 'Tout voir' },
  },
  en: {
    h1: 'Photos', title: 'Photos of Italian events in Switzerland: all galleries | TuttoItalia',
    desc: (g, f, c) => `${g} galleries and ${f} photos of Italian concerts, shows and nights out in ${c} Swiss cities: Zurich, Basel, Lugano, Geneva and more. Search by artist, city or year.`,
    intro: 'All TuttoItalia photo galleries: concerts, shows and evenings of the Italian community in Switzerland.',
    gallerie: 'event galleries', citta: 'cities in Switzerland', foto: 'photos published', home: 'Home',
    faqTitolo: 'Frequently asked questions',
    faq: (g, f, c, anni) => [
      { d: 'Where can I find photos of Italian concerts in Switzerland?', r: `On TuttoItalia, on this page: ${g} galleries with ${f} photos from Italian concerts, shows and parties in ${c} Swiss cities. Each gallery leads to the article with all the photos.` },
      { d: 'How do I search for photos of an artist or a city?', r: 'Type the name of the artist, venue or city in the search box, or pick a year with the buttons. Tapping a tag shows every gallery on that topic.' },
      { d: 'Which years do the photos cover?', r: `The galleries cover these years: ${anni}. New photos are added for every event the newsroom covers.` },
    ],
    elenco: { cerca: 'Search: artist, event, city, year…', cercaLabel: 'Search a gallery', tutti: 'All years', una: '1 gallery', molte: '{n} galleries', nessuna: 'No gallery found', nessunaSub: 'Try another word, for example the artist’s name or the city.', altre: 'Show more galleries', foto: 'photos', filtroAnno: 'Filter by year', locale: 'en-GB', tutteFoto: 'Show all photos', altreFoto: 'More photos', apri: 'Open the gallery', nascoste: 'There are {n} more galleries with fewer than 10 photos.', indietro: 'Go back', gallerie: 'Photo galleries', articoli: 'Articles', articolo: 'Article', conGalleria: 'with gallery · {n} photos', altriArticoli: 'Show more articles', fuoriAnno: 'No gallery with this word in {anno}. Here are the galleries from all years.', togliAnno: 'Remove the {anno} filter', cancella: 'Clear search', vediTutte: 'See all' },
  },
}

export function metadataFoto(lang: Lang): Metadata {
  const t = T[lang]
  const num = numeriFoto(tutteLeFoto(lang))
  const desc = t.desc(n(num.gallerie, lang), n(num.foto, lang), String(num.citta))
  return {
    title: t.title, description: desc,
    alternates: { canonical: `${B}${PERCORSO[lang]}`, languages: HREF },
    // anteprima social: la copertina della galleria piu' recente (prima non c'era nessuna immagine, 28.10.2026)
    openGraph: { title: t.title.replace(/ \| TuttoItalia$/, ''), description: desc, url: `${B}${PERCORSO[lang]}`, type: 'website', locale: OG[lang], siteName: 'tuttoItalia.ch', images: [tutteLeFoto(lang).find(v => v.copertina)?.copertina || `${B}/og/tuttoitalia.png`] },
  }
}

export default function PaginaFoto({ lang }: { lang: Lang }) {
  const t = T[lang]
  const voci = tutteLeFoto(lang)
  const num = numeriFoto(voci)
  const anniTesto = [...num.anni].reverse().join(', ')
  const faq = t.faq(n(num.gallerie, lang), n(num.foto, lang), String(num.citta), anniTesto)
  const url = `${B}${PERCORSO[lang]}`
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title.replace(/ \| TuttoItalia$/, ''), url, inLanguage: LOCALE[lang],
      description: t.desc(n(num.gallerie, lang), n(num.foto, lang), String(num.citta)),
      publisher: { '@type': 'NewsMediaOrganization', '@id': 'https://www.tuttoitalia.ch/#organization', name: 'tuttoItalia.ch', url: B },
      about: { '@type': 'Place', name: 'Switzerland', address: { '@type': 'PostalAddress', addressCountry: 'CH' } },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: voci.length,
        itemListElement: voci.slice(0, 60).map((v, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': 'ImageGallery', name: v.titolo, url: `${B}${v.href}`,
            ...(v.copertina ? { image: v.copertina } : {}),
            ...(v.data ? { datePublished: v.data } : {}),
            ...(v.tag.length ? { keywords: v.tag.map(x => x.name).join(', ') } : {}),
            ...(v.citta.length ? { contentLocation: v.citta.map(c => ({ '@type': 'Place', name: c, address: { '@type': 'PostalAddress', addressLocality: c, addressCountry: 'CH' } })) } : {}),
            numberOfItems: v.numero,
          },
        })),
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.home, item: lang === 'it' ? `${B}/` : `${B}/${lang}` },
        { '@type': 'ListItem', position: 2, name: t.h1, item: url },
      ],
    },
  ]

  return (
    <div className="container-tt pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      {/* Testata come le rubriche e «Lettere dei lettori» (variante C, 02.11.2026): filetto rosso, titolo,
          «Gallerie fotografiche», numeri a destra, una sola riga nera sotto. I numeri restano visibili
          (per chi legge e per i motori generativi) e uguali a quelli nei dati strutturati. */}
      <div className="mt-3.5 pb-3 border-b-[1.5px] border-black dark:border-ink flex flex-col sm:flex-row sm:items-end sm:justify-between gap-x-5 gap-y-2">
        <div className="flex items-baseline gap-3.5 flex-wrap min-w-0">
          <h1 className="relative pt-3 font-cooper font-bold text-ink text-[28px] sm:text-[34px] leading-none tracking-[-0.02em] before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">{t.h1}</h1>
          <span aria-hidden="true" className="w-px h-[18px] bg-line self-center translate-y-[5px]" />
          <h2 className="font-cooper font-bold text-[12.5px] tracking-[.14em] uppercase text-corpo">{t.elenco.gallerie}</h2>
        </div>
        {/* numeri nello stesso carattere del vecchio «150 gallerie · 2984 foto» (Cirano, 03.11.2026):
            testo semplice grigio, separati da un punto; l'etichetta e' il dt, cosi' non si ripete copiando */}
        <dl className="flex flex-wrap gap-x-1.5 gap-y-1 font-sans text-[14px] text-meta tabular-nums">
          {[[num.gallerie, t.gallerie], [num.citta, t.citta], [num.foto, t.foto]].map(([x, l], i) => (
            <div key={String(l)} className="flex items-baseline gap-1">
              {i > 0 && <span aria-hidden="true" className="mr-0.5">·</span>}
              <dd className="order-1">{n(Number(x), lang)}</dd>
              <dt className="order-2">{l}</dt>
            </div>
          ))}
        </dl>
      </div>
      <p className="font-sans text-[15px] leading-6 text-corpo mt-3">{t.intro}</p>{/* su una riga, senza larghezza massima (Cirano, 03.11.2026) */}

      <div className="mt-1"><ElencoFoto voci={voci} anni={num.anni} t={t.elenco} lang={lang} /></div>
      <FaqSezione faq={faq} className="mt-16" titolo={t.faqTitolo} />
    </div>
  )
}
