// Servizi in fase di test (Beta): raccolti in un solo bottone «Novità in prova» con la tendina, nella
// testata desktop (components/Header.tsx) e a fisarmonica nel menu del telefono (components/MenuMobile.tsx).
// Scelta di Cirano del 10.11.2026 (versione A desktop, versione 1 mobile). Nomi, ordine e visibilita'
// seguono la Regia del sito (Menu e pagine) come le altre scorciatoie.
import type { ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'

// href: pagina che non sta in /<id> (la guida ristoranti e' dentro la rubrica Gastronomia di ogni lingua)
export type ServizioBeta = { id: string; href?: Record<Lang, string>; nomi: Record<Lang, string>; ico: ReactNode; c: string }

export const SERVIZI_BETA: ServizioBeta[] = [
  { id: 'lavoro', nomi: { it: 'Cerco/offro lavoro', de: 'Jobs suchen/anbieten', fr: 'Offres/demandes d’emploi', en: 'Find/offer jobs' },
    c: 'bg-[#fdf1e4] text-[#9a4a00] dark:bg-[#36261a] dark:text-[#f2b26b]', ico: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></> },
  { id: 'mercatino', nomi: { it: 'Mercatino', de: 'Marktplatz', fr: 'Petites annonces', en: 'Marketplace' },
    c: 'bg-[#f1ecfb] text-[#5b3aa8] dark:bg-[#2a2340] dark:text-[#c4b2f5]', ico: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.5" /></> },
  { id: 'immobiliare', nomi: { it: 'Immobiliare', de: 'Immobilien', fr: 'Immobilier', en: 'Property' },
    c: 'bg-[#e8f0fb] text-[#1d4f91] dark:bg-[#1c2a40] dark:text-[#9cc2f5]', ico: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></> },
  { id: 'case-vacanza', nomi: { it: 'Case vacanza', de: 'Ferienhäuser', fr: 'Locations de vacances', en: 'Holiday homes' },
    c: 'bg-[#e5f5f3] text-[#0c5a52] dark:bg-[#15302c] dark:text-[#7fd8cb]', ico: <><path d="M12 3v18" /><path d="M4 11a8 8 0 0 1 16 0z" /><path d="M5 21h14" /></> },
  { id: 'incontri', nomi: { it: 'Incontri', de: 'Begegnungen', fr: 'Rencontres', en: 'Meet-ups' },
    c: 'bg-[#fbeaf0] text-[#8a2a4c] dark:bg-[#3a1c28] dark:text-[#f2a3bf]', ico: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></> },
  { id: 'biglietti', nomi: { it: 'Biglietti', de: 'Tickets', fr: 'Billets', en: 'Tickets' },
    c: 'bg-[#fdecec] text-[#b3261e] dark:bg-[#3a1a1a] dark:text-[#ff9f98]', ico: <><path d="M3 8V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a2 2 0 0 0 0 4v0a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4V8z" /><path d="M14 5v14" strokeDasharray="2 2" /></> },
  { id: 'guida-ristoranti', nomi: { it: 'Guida ai Ristoranti', de: 'Restaurantführer', fr: 'Guide des restaurants', en: 'Restaurant guide' },
    href: { it: '/rubrica/gastronomia/guida', de: '/rubrica/gastronomie-german/guida', fr: '/rubrica/gastronomie-french/guida', en: '/rubrica/gastronomy/guida' },
    c: 'bg-[#e7f0ea] text-[#0c3b26] dark:bg-[#17302a] dark:text-[#8fd6b4]', ico: <><path d="M7 3v18" /><path d="M4 3v5a3 3 0 0 0 6 0V3" /><path d="M17 21v-7" /><path d="M17 14c-2 0-3-2-3-5.5S15.3 3 17 3z" /></> },
  { id: 'sport-coni', nomi: { it: 'Club sportivi', de: 'Sportvereine', fr: 'Clubs sportifs', en: 'Sports clubs' },
    c: 'bg-[#e7f4ec] text-[#0b5e30] dark:bg-[#16301f] dark:text-[#6fd6a4]', ico: <><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10z" /><path d="M12 3v4M16 10l4.5-1.5M14.5 14.5l2.5 4M9.5 14.5 7 18.5M8 10 3.5 8.5" /></> },
  { id: 'benessere', nomi: { it: 'Benessere', de: 'Wellness', fr: 'Bien-être', en: 'Wellness' },
    c: 'bg-[#eef6e4] text-[#3b6d11] dark:bg-[#22301a] dark:text-[#b2dd85]', ico: <><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" /><path d="M5 19 13 11" /></> },
  { id: 'alimentazione', nomi: { it: 'Alimentazione', de: 'Ernährung', fr: 'Alimentation', en: 'Nutrition' },
    c: 'bg-[#fdf6e0] text-[#7a5a00] dark:bg-[#33291a] dark:text-[#f0cf75]', ico: <><path d="M4 11h16a8 8 0 0 1-16 0z" /><path d="M9 7c0-2 1-3 3-3M15 8a3 3 0 0 0-3-3" /></> },
  { id: 'beauty', nomi: { it: 'Beauty', de: 'Beauty', fr: 'Beauté', en: 'Beauty' },
    c: 'bg-[#fbeef6] text-[#8a2a6c] dark:bg-[#3a1c30] dark:text-[#f2a3d8]', ico: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></> },
]
export const ID_BETA = new Set(SERVIZI_BETA.map(s => s.id))
// Bottone «Novità BETA»: la parola e poi l'etichetta BETA, la stessa che sta a destra di ogni voce (Cirano, 13.11.2026)
export const NOVITA_PROVA: Record<Lang, string> = { it: 'Novità', de: 'Neu', fr: 'Nouveautés', en: 'New' }
// Indirizzo della voce; casa = home della lingua con la barra finale («/», «/de/»...)
export const hrefBeta = (s: ServizioBeta, lang: Lang, casa: string) => s.href?.[lang] ?? `${casa}${s.id}`
export function BollinoBeta() {
  return <span className="bollino-beta">BETA</span>
}
