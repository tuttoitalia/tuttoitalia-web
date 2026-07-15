// Costanti e helper PURI (niente fs/path): possono essere importati sia dai
// Server Component sia dai Client Component. lib/content.ts (che legge i JSON con
// fs) re-esporta tutto da qui, così i server component possono continuare a
// importare da '@/lib/content'.

export type Lang = 'it' | 'de' | 'fr' | 'en'

// Il campo `video` dell'export Webflow è un oggetto { url, metadata } con un link
// youtube.com/watch?v=<id> (non embeddabile in iframe). Estrae l'ID e restituisce l'URL embed.
export function youtubeEmbed(raw: unknown): string | null {
  if (!raw) return null
  const url = typeof raw === 'string' ? raw : (raw as { url?: string }).url
  if (!url || typeof url !== 'string') return null
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (m) return `https://www.youtube.com/embed/${m[1]}`
  if (/^https?:\/\//.test(url)) return url
  return null
}

// La lingua nell'export Webflow è inaffidabile: la fonte di verità è la rubrica.
// Mappa esplicita slug categoria → lingua (10 rubriche per lingua).
export const CAT_LANG: Record<string, Lang> = {
  // italiano
  attualita: 'it', cinema: 'it', eventi: 'it', gastronomia: 'it', imprese: 'it',
  motori: 'it', musica: 'it', sport: 'it', turismo: 'it', 'wellness-e-salute': 'it',
  // tedesco
  aktuell: 'de', kino: 'de', veranstaltungen: 'de', 'gastronomie-german': 'de', unternehmen: 'de',
  motoren: 'de', musik: 'de', 'sport-german': 'de', tourismus: 'de', 'wellness-deutsch': 'de',
  // francese
  'actualite-french': 'fr', 'cinema-french': 'fr', evenements: 'fr', 'gastronomie-french': 'fr', entreprises: 'fr',
  moteurs: 'fr', musique: 'fr', 'sport-french': 'fr', tourisme: 'fr', 'wellness-fr': 'fr',
  // inglese
  actuality: 'en', 'cinema-english': 'en', events: 'en', gastronomy: 'en', business: 'en',
  'car-motorcycle': 'en', music: 'en', 'sports-english': 'en', tourism: 'en', 'wellness-english': 'en',
}

export function fmtData(d: string | null, lang: Lang = 'it'): string {
  if (!d) return ''
  const dt = new Date(d)
  const loc = lang === 'de' ? 'de-CH' : lang === 'fr' ? 'fr-CH' : lang === 'en' ? 'en-GB' : 'it-IT'
  return dt.toLocaleDateString(loc, { day: '2-digit', month: 'long', year: 'numeric' })
}

// "Leggi l'articolo" nelle 4 lingue
export const LEGGI: Record<Lang, string> = {
  it: "Leggi l'articolo",
  de: 'Artikel lesen',
  fr: "Lire l'article",
  en: 'Read the article',
}

// "di <autore>" nelle 4 lingue
export const DI: Record<Lang, string> = { it: 'di', de: 'von', fr: 'de', en: 'by' }

// Home di ciascuna lingua
export const HOME_HREF: Record<Lang, string> = { it: '/', de: '/de/', fr: '/fr/', en: '/en/' }

// Slug della rubrica "cinema" per lingua (in tedesco è 'kino')
export const CINEMA_SLUG: Record<Lang, string> = {
  it: 'cinema', de: 'kino', fr: 'cinema-french', en: 'cinema-english',
}

// Navigazione (10 rubriche) localizzata: slug reale della CMS + etichetta per lingua.
export const NAV: Record<Lang, { label: string; slug: string }[]> = {
  it: [
    { label: 'Attualità', slug: 'attualita' }, { label: 'Cinema', slug: 'cinema' },
    { label: 'Eventi', slug: 'eventi' }, { label: 'Gastronomia', slug: 'gastronomia' },
    { label: 'Imprese', slug: 'imprese' }, { label: 'Motori', slug: 'motori' },
    { label: 'Musica', slug: 'musica' }, { label: 'Sport', slug: 'sport' },
    { label: 'Turismo', slug: 'turismo' }, { label: 'Wellness & Salute', slug: 'wellness-e-salute' },
  ],
  de: [
    { label: 'Aktuell', slug: 'aktuell' }, { label: 'Kino', slug: 'kino' },
    { label: 'Veranstaltungen', slug: 'veranstaltungen' }, { label: 'Gastronomie', slug: 'gastronomie-german' },
    { label: 'Unternehmen', slug: 'unternehmen' }, { label: 'Motoren', slug: 'motoren' },
    { label: 'Musik', slug: 'musik' }, { label: 'Sport', slug: 'sport-german' },
    { label: 'Tourismus', slug: 'tourismus' }, { label: 'Wellness', slug: 'wellness-deutsch' },
  ],
  fr: [
    { label: 'Actualité', slug: 'actualite-french' }, { label: 'Cinéma', slug: 'cinema-french' },
    { label: 'Événements', slug: 'evenements' }, { label: 'Gastronomie', slug: 'gastronomie-french' },
    { label: 'Entreprises', slug: 'entreprises' }, { label: 'Moteurs', slug: 'moteurs' },
    { label: 'Musique', slug: 'musique' }, { label: 'Sport', slug: 'sport-french' },
    { label: 'Tourisme', slug: 'tourisme' }, { label: 'Wellness', slug: 'wellness-fr' },
  ],
  en: [
    { label: 'Actuality', slug: 'actuality' }, { label: 'Cinema', slug: 'cinema-english' },
    { label: 'Events', slug: 'events' }, { label: 'Gastronomy', slug: 'gastronomy' },
    { label: 'Business', slug: 'business' }, { label: 'Motors', slug: 'car-motorcycle' },
    { label: 'Music', slug: 'music' }, { label: 'Sports', slug: 'sports-english' },
    { label: 'Tourism', slug: 'tourism' }, { label: 'Wellness', slug: 'wellness-english' },
  ],
}

// Etichette UI localizzate (header, articolo, ecc.)
export const UI: Record<Lang, {
  home: string; concorsi: string; chiSiamo: string; pubblicita: string; contatti: string;
  cerca: string; galleria: string; adQui: string; adSub: string; adCta: string; menu: string;
}> = {
  it: { home: 'Home', concorsi: 'Concorsi', chiSiamo: 'Chi siamo', pubblicita: 'Pubblicità', contatti: 'Contatti', cerca: 'Cerca', galleria: 'Galleria foto', adQui: 'La tua pubblicità qui', adSub: "Raggiungi ogni mese 95'000 lettori italiani in Svizzera", adCta: 'Scopri le offerte', menu: 'Menu' },
  de: { home: 'Home', concorsi: 'Wettbewerbe', chiSiamo: 'Über uns', pubblicita: 'Werbung', contatti: 'Kontakt', cerca: 'Suche', galleria: 'Fotogalerie', adQui: 'Ihre Werbung hier', adSub: "Erreiche monatlich 95'000 italienische Leser in der Schweiz", adCta: 'Angebote entdecken', menu: 'Menü' },
  fr: { home: 'Accueil', concorsi: 'Concours', chiSiamo: 'À propos', pubblicita: 'Publicité', contatti: 'Contact', cerca: 'Recherche', galleria: 'Galerie photo', adQui: 'Votre publicité ici', adSub: "Atteignez chaque mois 95'000 lecteurs italiens en Suisse", adCta: 'Découvrir les offres', menu: 'Menu' },
  en: { home: 'Home', concorsi: 'Contests', chiSiamo: 'About us', pubblicita: 'Advertising', contatti: 'Contact', cerca: 'Search', galleria: 'Photo gallery', adQui: 'Your ad here', adSub: "Reach 95'000 Italian readers in Switzerland every month", adCta: 'See our offers', menu: 'Menu' },
}

// Lingua a partire dal pathname (per i componenti client montati una sola volta)
export function langFromPath(pathname: string): Lang {
  if (pathname.startsWith('/de')) return 'de'
  if (pathname.startsWith('/fr')) return 'fr'
  if (pathname.startsWith('/en')) return 'en'
  return 'it'
}
