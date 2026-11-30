// Costanti e helper PURI (niente fs/path): possono essere importati sia dai
// Server Component sia dai Client Component. lib/content.ts (che legge i JSON con
// fs) re-esporta tutto da qui, così i server component possono continuare a
// importare da '@/lib/content'.

import '@/lib/primo-del-mese'
import { menuDi, specialiDi } from './impostazioni'

export type Lang = 'it' | 'de' | 'fr' | 'en'

// Il campo `video` dell'export Webflow è un oggetto { url, metadata } con un link
// youtube.com/watch?v=<id> (non embeddabile in iframe). Estrae l'ID e restituisce l'URL embed.
export function youtubeEmbed(raw: unknown): string | null {
  if (!raw) return null
  const url = typeof raw === 'string' ? raw : (raw as { url?: string }).url
  if (!url || typeof url !== 'string') return null
  // YouTube anche Shorts e dirette; Vimeo, Instagram e TikTok nel loro lettore (Cirano, 08.11.2026):
  // la pagina normale di questi siti non si puo' incorporare. Facebook e i nostri file restano com'erano.
  const m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)
  if (m) return `https://www.youtube.com/embed/${m[1]}`
  const vm = url.match(/^https?:\/\/(?:www\.)?vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`
  const ig = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/)
  if (ig) return `https://www.instagram.com/${ig[1] === 'reels' ? 'reel' : ig[1]}/${ig[2]}/embed`
  const tt = url.match(/tiktok\.com\/(?:@[\w.-]+\/video\/|embed\/(?:v2\/)?|v\/)(\d{8,})/)
  if (tt) return `https://www.tiktok.com/embed/v2/${tt[1]}`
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
  // politica: la rubrica e' nata dopo, e nei dati sorgente le quattro versioni
  // risultano tutte italiane. Senza queste righe gli articoli francesi, tedeschi
  // e inglesi di politica venivano contati come italiani.
  politica: 'it', politik: 'de', politique: 'fr', politics: 'en',
  // lettere dei lettori (rubrica nata il 07.10.2026)
  'lettere-dei-lettori': 'it', leserbriefe: 'de', 'courrier-des-lecteurs': 'fr', 'readers-letters': 'en',
}

/**
 * Le rubriche sono le stesse dieci (piu' politica) in quattro lingue, ma con
 * slug che non seguono una regola sola (cinema/kino/cinema-french/cinema-english,
 * sport/sport-german/sport-french/sports-english). Questa tabella dice quali
 * pagine sono la stessa rubrica in lingue diverse: serve per l'hreflang, che
 * senza un accoppiamento esplicito rischierebbe di collegare rubriche sbagliate.
 */
export const RUBRICHE_PARALLELE: { it: string; de: string; fr: string; en: string }[] = [
  { it: 'attualita',         de: 'aktuell',            fr: 'actualite-french',   en: 'actuality' },
  { it: 'cinema',            de: 'kino',               fr: 'cinema-french',      en: 'cinema-english' },
  { it: 'eventi',            de: 'veranstaltungen',    fr: 'evenements',         en: 'events' },
  { it: 'gastronomia',       de: 'gastronomie-german', fr: 'gastronomie-french', en: 'gastronomy' },
  { it: 'imprese',           de: 'unternehmen',        fr: 'entreprises',        en: 'business' },
  { it: 'motori',            de: 'motoren',            fr: 'moteurs',            en: 'car-motorcycle' },
  { it: 'musica',            de: 'musik',              fr: 'musique',            en: 'music' },
  { it: 'sport',             de: 'sport-german',       fr: 'sport-french',       en: 'sports-english' },
  { it: 'turismo',           de: 'tourismus',          fr: 'tourisme',           en: 'tourism' },
  { it: 'wellness-e-salute', de: 'wellness-deutsch',   fr: 'wellness-fr',        en: 'wellness-english' },
  { it: 'politica',          de: 'politik',            fr: 'politique',          en: 'politics' },
  { it: 'lettere-dei-lettori', de: 'leserbriefe',      fr: 'courrier-des-lecteurs', en: 'readers-letters' },
]

/**
 * Lettere dei lettori: le lettere che arrivano in redazione con preghiera di
 * pubblicazione. Non sta nella riga delle rubriche (gia' piena) ma in testata,
 * prima di "Concorsi". La pagina rubrica mostra in cima come scriverci.
 */
export const LETTERE: Record<Lang, { slug: string; voce: string; intro: string; scrivi: string }> = {
  it: { slug: 'lettere-dei-lettori', voce: 'Lettere',
    intro: 'Qui pubblichiamo le lettere che lettrici e lettori inviano alla redazione: opinioni, proposte e testimonianze degli italiani in Svizzera e nel mondo.',
    scrivi: 'Vuoi scriverci? Manda la tua lettera con nome, cognome e località a' },
  de: { slug: 'leserbriefe', voce: 'Leserbriefe',
    intro: 'Hier veröffentlichen wir die Briefe unserer Leserinnen und Leser: Meinungen, Vorschläge und Erfahrungen von Italienerinnen und Italienern in der Schweiz und in der Welt.',
    scrivi: 'Möchten Sie uns schreiben? Senden Sie Ihren Brief mit Vor- und Nachname sowie Wohnort an' },
  fr: { slug: 'courrier-des-lecteurs', voce: 'Courrier',
    intro: 'Nous publions ici les lettres que nos lectrices et lecteurs envoient à la rédaction: opinions, propositions et témoignages des Italiens de Suisse et du monde.',
    scrivi: 'Vous souhaitez nous écrire? Envoyez votre lettre avec vos nom, prénom et localité à' },
  en: { slug: 'readers-letters', voce: 'Letters',
    intro: 'Here we publish the letters our readers send to the newsroom: opinions, proposals and first-hand accounts from Italians in Switzerland and around the world.',
    scrivi: 'Want to write to us? Send your letter with your full name and town to' },
}
export const EMAIL_LETTERE = 'redazione@tuttoitalia.ch'

/** Le altre lingue della stessa rubrica (vuoto se lo slug non e' in tabella). */
export function rubricheSorelle(slug: string): { it: string; de: string; fr: string; en: string } | undefined {
  return RUBRICHE_PARALLELE.find(r => r.it === slug || r.de === slug || r.fr === slug || r.en === slug)
}

export function fmtData(d: string | null, lang: Lang = 'it'): string {
  if (!d) return ''
  const dt = new Date(d)
  const loc = lang === 'de' ? 'de-CH' : lang === 'fr' ? 'fr-CH' : lang === 'en' ? 'en-GB' : 'it-IT'
  // Giorno senza zero davanti: "7 maggio 2026", mai "07 maggio 2026" (22.10.2026)
  return dt.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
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

/**
 * Le lettere dei lettori non sono articoli della redazione: ovunque si presentino
 * (pagina, card, elenchi, "Salva", "Leggi") i testi parlano di lettera inviata da un lettore.
 */
export const eLettera = (a: { category_slug?: string | null }): boolean =>
  !!a.category_slug && Object.values(LETTERE).some(l => l.slug === a.category_slug)

export const TESTI_LETTERA: Record<Lang, { inviataDa: string; leggi: string; salva: string; etichetta: string; correlati: string }> = {
  it: { inviataDa: 'Lettera inviata da', leggi: 'Leggi la lettera', salva: 'Salva lettera', etichetta: 'Lettera di un lettore', correlati: 'Da leggere anche' },
  de: { inviataDa: 'Leserbrief von', leggi: 'Leserbrief lesen', salva: 'Leserbrief speichern', etichetta: 'Brief eines Lesers', correlati: 'Auch interessant' },
  fr: { inviataDa: 'Lettre envoyée par', leggi: 'Lire la lettre', salva: 'Enregistrer la lettre', etichetta: "Lettre d'un lecteur", correlati: 'À lire aussi' },
  en: { inviataDa: 'Letter sent by', leggi: 'Read the letter', salva: 'Save letter', etichetta: "A reader's letter", correlati: 'You may also like' },
}

/** "Leggi l'articolo", oppure "Leggi la lettera" per le lettere dei lettori. */
export const leggiDi = (a: { category_slug?: string | null; lang: Lang }): string =>
  eLettera(a) ? TESTI_LETTERA[a.lang].leggi : LEGGI[a.lang]

/** "di" davanti al nome dell'autore, oppure "Lettera inviata da" per le lettere dei lettori. */
export const diAutore = (a: { category_slug?: string | null; lang: Lang }): string =>
  eLettera(a) ? TESTI_LETTERA[a.lang].inviataDa : DI[a.lang]

// Home di ciascuna lingua
export const HOME_HREF: Record<Lang, string> = { it: '/', de: '/de/', fr: '/fr/', en: '/en/' }
// Indirizzo da linkare per la home stessa (logo, voce Home): senza la barra finale, che fuori dalla radice costa
// un 301 (/de/ verso /de, regola 2 di public/.htaccess). Il <Link> di Next la toglieva da solo, l'ancora assoluta
// delle pagine eventi (LinkCasa) no: 2 link in 301 su ogni pagina eventi de/fr/en (30.11.2026). HOME_HREF resta
// con la barra perche' fa da prefisso (`${HOME_HREF[lang]}foto`).
export const HOME_LINK: Record<Lang, string> = { it: '/', de: '/de', fr: '/fr', en: '/en' }
// Pagina Pubblicità con l'indirizzo nella lingua del lettore (dal 22.10.2026). I vecchi
// /de|fr|en/pubblicita fanno 301 verso questi (public/.htaccess).
export const PUBBLICITA_HREF: Record<Lang, string> = { it: '/pubblicita', de: '/de/werbung', fr: '/fr/publicite', en: '/en/advertising' }

// Slug della rubrica "cinema" per lingua (in tedesco è 'kino')
export const CINEMA_SLUG: Record<Lang, string> = {
  it: 'cinema', de: 'kino', fr: 'cinema-french', en: 'cinema-english',
}

// Navigazione: l'elenco vero arriva dal gestionale (vedi lib/impostazioni.ts e
// NAV piu' sotto). Questo e' il menu con cui il sito e' nato, usato come riserva
// se le impostazioni non contengono niente per quella lingua.
export const NAV_DI_PARTENZA: Record<Lang, { label: string; slug: string }[]> = {
  it: [
    { label: 'Attualità', slug: 'attualita' }, { label: 'Cinema', slug: 'cinema' },
    { label: 'Eventi', slug: 'eventi' }, { label: 'Gastronomia', slug: 'gastronomia' },
    { label: 'Imprese', slug: 'imprese' }, { label: 'Motori', slug: 'motori' },
    { label: 'Musica', slug: 'musica' }, { label: 'Politica', slug: 'politica' },
    { label: 'Sport', slug: 'sport' },
    { label: 'Turismo', slug: 'turismo' }, { label: 'Wellness & Salute', slug: 'wellness-e-salute' },
  ],
  de: [
    { label: 'Aktuell', slug: 'aktuell' }, { label: 'Kino', slug: 'kino' },
    { label: 'Veranstaltungen', slug: 'veranstaltungen' }, { label: 'Gastronomie', slug: 'gastronomie-german' },
    { label: 'Unternehmen', slug: 'unternehmen' }, { label: 'Motoren', slug: 'motoren' },
    { label: 'Musik', slug: 'musik' }, { label: 'Politik', slug: 'politik' },
    { label: 'Sport', slug: 'sport-german' },
    { label: 'Tourismus', slug: 'tourismus' }, { label: 'Wellness', slug: 'wellness-deutsch' },
  ],
  fr: [
    { label: 'Actualité', slug: 'actualite-french' }, { label: 'Cinéma', slug: 'cinema-french' },
    { label: 'Événements', slug: 'evenements' }, { label: 'Gastronomie', slug: 'gastronomie-french' },
    { label: 'Entreprises', slug: 'entreprises' }, { label: 'Moteurs', slug: 'moteurs' },
    { label: 'Musique', slug: 'musique' }, { label: 'Politique', slug: 'politique' },
    { label: 'Sport', slug: 'sport-french' },
    { label: 'Tourisme', slug: 'tourisme' }, { label: 'Wellness', slug: 'wellness-fr' },
  ],
  en: [
    { label: 'Actuality', slug: 'actuality' }, { label: 'Cinema', slug: 'cinema-english' },
    { label: 'Events', slug: 'events' }, { label: 'Gastronomy', slug: 'gastronomy' },
    { label: 'Business', slug: 'business' }, { label: 'Motors', slug: 'car-motorcycle' },
    { label: 'Music', slug: 'music' }, { label: 'Politics', slug: 'politics' },
    { label: 'Sports', slug: 'sports-english' },
    { label: 'Tourism', slug: 'tourism' }, { label: 'Wellness', slug: 'wellness-english' },
  ],
}

// Menu effettivo: quello salvato nel gestionale, con in coda gli speciali che
// hanno chiesto di comparire nel menu. Se per una lingua non c'e' niente,
// resta il menu di partenza.
export const NAV: Record<Lang, { label: string; slug: string; href?: string }[]> = (() => {
  const out = {} as Record<Lang, { label: string; slug: string; href?: string }[]>
  for (const lang of ['it', 'de', 'fr', 'en'] as Lang[]) {
    const dal_gestionale = menuDi(lang).map(v => ({ label: v.label, slug: v.slug, ...(v.href ? { href: v.href } : {}) }))
    const base = dal_gestionale.length ? dal_gestionale : NAV_DI_PARTENZA[lang]
    const speciali = specialiDi(lang)
      .filter(s => s.inMenu)
      .map(s => ({ label: s.titolo, slug: s.slug, href: `/speciale/${s.slug}` }))
    out[lang] = [...base, ...speciali]
  }
  return out
})()

// Etichette UI localizzate (header, articolo, ecc.)
export const UI: Record<Lang, {
  home: string; concorsi: string; chiSiamo: string; pubblicita: string; contatti: string;
  cerca: string; galleria: string; adQui: string; adSub: string; adCta: string; menu: string; chiedi: string;
}> = {
  it: { home: 'Home', concorsi: 'Concorsi', chiSiamo: 'Chi siamo', pubblicita: 'Pubblicità', contatti: 'Contatti', cerca: 'Cerca', galleria: 'Galleria foto', adQui: 'La tua pubblicità qui', adSub: "Raggiungi ogni mese 114'000 lettori italiani in Svizzera", adCta: 'Scopri le offerte', menu: 'Menu', chiedi: 'Fai una ricerca intelligente' },
  de: { home: 'Home', concorsi: 'Wettbewerbe', chiSiamo: 'Über uns', pubblicita: 'Werbung', contatti: 'Kontakt', cerca: 'Suche', galleria: 'Fotogalerie', adQui: 'Ihre Werbung hier', adSub: "Erreiche monatlich 114'000 italienische Leser in der Schweiz", adCta: 'Angebote entdecken', menu: 'Menü', chiedi: 'Intelligente Suche' },
  fr: { home: 'Accueil', concorsi: 'Concours', chiSiamo: 'À propos', pubblicita: 'Publicité', contatti: 'Contact', cerca: 'Recherche', galleria: 'Galerie photo', adQui: 'Votre publicité ici', adSub: "Atteignez chaque mois 114'000 lecteurs italiens en Suisse", adCta: 'Découvrir les offres', menu: 'Menu', chiedi: 'Recherche intelligente' },
  en: { home: 'Home', concorsi: 'Contests', chiSiamo: 'About us', pubblicita: 'Advertising', contatti: 'Contact', cerca: 'Search', galleria: 'Photo gallery', adQui: 'Your ad here', adSub: "Reach 114'000 Italian readers in Switzerland every month", adCta: 'See our offers', menu: 'Menu', chiedi: 'Smart search' },
}

// Etichette della pagina "Chiedi a TuttoItalia" (assistente AI)
export const CHAT: Record<Lang, {
  titolo: string; sottotitolo: string; placeholder: string; invia: string; nuova: string;
  approfondire: string; pensando: string; disclaimer: string; esempi: string[];
}> = {
  it: {
    titolo: 'Chiedi a TuttoItalia', sottotitolo: 'L’assistente che risponde sulla vita italiana in Svizzera, basandosi sui nostri articoli.',
    placeholder: 'Fai una domanda… (es. quali concerti italiani ci sono a Zurigo?)', invia: 'Chiedi', nuova: 'Nuova domanda',
    approfondire: 'Per approfondire', pensando: 'Sto cercando tra gli articoli…',
    disclaimer: 'Le risposte sono generate automaticamente sulla base degli articoli di TuttoItalia.ch e possono contenere imprecisioni. Verifica sempre negli articoli citati.',
    esempi: ['Quali concerti italiani ci sono a Zurigo?', 'Cosa c’è al cinema italiano in Svizzera?', 'Eventi italiani in programma questo mese'],
  },
  de: {
    titolo: 'Frag TuttoItalia', sottotitolo: 'Der Assistent, der auf Basis unserer Artikel über das italienische Leben in der Schweiz antwortet.',
    placeholder: 'Stelle eine Frage…', invia: 'Fragen', nuova: 'Neue Frage',
    approfondire: 'Mehr dazu', pensando: 'Ich durchsuche die Artikel…',
    disclaimer: 'Die Antworten werden automatisch auf Basis der Artikel von TuttoItalia.ch erstellt und können Ungenauigkeiten enthalten. Prüfe immer die zitierten Artikel.',
    esempi: ['Welche italienischen Konzerte gibt es in Zürich?', 'Was läuft im italienischen Kino in der Schweiz?', 'Italienische Veranstaltungen diesen Monat'],
  },
  fr: {
    titolo: 'Demandez à TuttoItalia', sottotitolo: 'L’assistant qui répond sur la vie italienne en Suisse, sur la base de nos articles.',
    placeholder: 'Posez une question…', invia: 'Demander', nuova: 'Nouvelle question',
    approfondire: 'Pour aller plus loin', pensando: 'Je cherche dans les articles…',
    disclaimer: 'Les réponses sont générées automatiquement à partir des articles de TuttoItalia.ch et peuvent contenir des imprécisions. Vérifiez toujours dans les articles cités.',
    esempi: ['Quels concerts italiens à Zurich ?', 'Quel cinéma italien en Suisse ?', 'Événements italiens ce mois-ci'],
  },
  en: {
    titolo: 'Ask TuttoItalia', sottotitolo: 'The assistant that answers about Italian life in Switzerland, based on our articles.',
    placeholder: 'Ask a question…', invia: 'Ask', nuova: 'New question',
    approfondire: 'Read more', pensando: 'Searching the articles…',
    disclaimer: 'Answers are generated automatically from TuttoItalia.ch articles and may contain inaccuracies. Always check the cited articles.',
    esempi: ['Which Italian concerts are in Zurich?', 'What’s on in Italian cinema in Switzerland?', 'Italian events happening this month'],
  },
}

// Lingua a partire dal pathname (per i componenti client montati una sola volta)
export function langFromPath(pathname: string): Lang {
  if (pathname.startsWith('/de')) return 'de'
  if (pathname.startsWith('/fr')) return 'fr'
  if (pathname.startsWith('/en')) return 'en'
  // Le rubriche NON hanno il prefisso di lingua: la lingua è nello SLUG della
  // rubrica (es. /rubrica/sport-german = tedesco), come per gli articoli. Senza
  // questo, l'header su una rubrica DE/FR/EN mostrava la bandiera italiana.
  const m = pathname.match(/^\/rubrica\/([^/?#]+)/)
  if (m && CAT_LANG[m[1]]) return CAT_LANG[m[1]]
  // Concorsi: la lingua sta nel primo segmento (/wettbewerbe, /concours, /contests: components/concorsi/lingua.ts)
  const conc = pathname.match(/^\/(wettbewerbe|concours|contests)(?=\/|$)/)
  if (conc) return conc[1] === 'wettbewerbe' ? 'de' : conc[1] === 'concours' ? 'fr' : 'en'
  return 'it'
}
