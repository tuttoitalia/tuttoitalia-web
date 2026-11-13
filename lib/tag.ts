import { RUMORE } from './tag-norm'

// Quante voci deve avere una pagina tag per meritare l'indicizzazione.
//
// Sul sito live i /tag/ sono `noindex, follow` da sempre, e a fine luglio 2026
// abbiamo dovuto ripulire Search Console proprio da loro: 4.413 URL "Rilevata,
// ma attualmente non indicizzata" erano quasi tutti pagine tag scoperte dalla
// sitemap automatica di Webflow. Qui le pagine tag costruite sono 1.558: senza
// questa soglia, al cutover si rifarebbe la valanga, con in piu' il problema dei
// tag quasi-gemelli che si farebbero concorrenza fra loro (volkshaus-zurich /
// volkshaus-in-zurich, concerti-italiani / concerti-italiani-in-svizzera).
//
// 01.10.2026: accese, URL storico /tags/<slug> (come su Webflow). Ogni tag usato in
// almeno un articolo ha la sua pagina (le 1.287 "404" di Search Console tornano vive);
// a Google vanno solo quelle con almeno 3 articoli (~1.000): una pagina tag con un
// solo articolo e' un doppione di quell'articolo. 5 = ~390 pagine, 10 = ~130.
// Prima di alzarlo davvero conviene unire i tag gemelli, se no si indicizzano
// due pagine che dicono la stessa cosa.
//
// 09.10.2026: gemelli uniti con gli alias (content/tag-alias.json, tabella web_tag_alias
// del gestionale; verifica con scripts/tag-gemelli.mjs): la variante non ha piu' una
// pagina, i suoi articoli finiscono sul tag canonico e il vecchio URL fa 301.
//
// Vale per il <meta robots> (app/tags/[slug]), la sitemap (app/sitemap.ts) e l'elenco
// letto dal gestionale (app/tag-elenco.json): tutti passano da tagIndicizzabile() in
// lib/content.ts, cosi' dicono la stessa identica cosa.
// 13.11.2026: da 3 a 2 (Cirano): un tag con due articoli e' gia' una pagina che collega piu' pezzi; sotto resta noindex
export const SOGLIA_TAG_INDEX = 2

// ─── Tag visibili sotto l'articolo ────────────────────────────────────────────
// Sotto l'articolo se ne mostrano pochi (4-6), quelli che portano a pagine utili:
// artista, locale, citta', tour. Gli altri NON si cancellano: restano nel tag
// dell'articolo e finiscono nei dati strutturati (JSON-LD `keywords`), invisibili
// al lettore ma letti da motori di ricerca e AI. Un muro di 20+ etichette quasi
// uguali ("Concerto Zurigo, Losanna", "concerti italiani Zurigo, Losanna") e'
// rumore per chi legge e sa di keyword stuffing per i motori.
export const TAG_VISIBILI_MAX = 6
export const TAG_VISIBILI_MIN = 4

// Etichette SEO generiche o composte (RUMORE, importata in testa): mai tra le visibili.
// La regex vive in lib/tag-norm.ts, condivisa col gestionale.
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

export function tagVisibili<T extends { slug: string; name: string }>(tags: T[], conteggio: (slug: string) => number, forzati: T[] = []): T[] {
  // forzati = tag "artista + citta'" (lib/tag-artista.ts): sempre per primi.
  const slugForzati = new Set(forzati.map(t => t.slug))
  const puliti = tags.filter(t => !RUMORE.test(t.name.trim()) && !slugForzati.has(t.slug))
  // Piu' articoli = pagina tag piu' ricca = soggetto vero; a parita', nome piu' corto.
  const ordinati = [...puliti].sort((a, b) => (conteggio(b.slug) - conteggio(a.slug)) || (a.name.length - b.name.length))
  const scelti: T[] = forzati.slice(0, TAG_VISIBILI_MAX)
  const gemello = (t: T) => { const n = norm(t.name); return scelti.some(s => { const m = norm(s.name); return n.includes(m) || m.includes(n) }) }
  // Prima i tag con una pagina (almeno un articolo), fino a 6; poi, solo per
  // arrivare a 4, anche quelli senza pagina. Niente quasi-gemelli
  // ("Hallenstadion Zurigo" se c'e' gia' "Hallenstadion").
  for (const t of ordinati) {
    if (scelti.length >= TAG_VISIBILI_MAX) break
    if (conteggio(t.slug) > 0 && !gemello(t)) scelti.push(t)
  }
  for (const t of ordinati) {
    if (scelti.length >= TAG_VISIBILI_MIN) break
    if (!scelti.includes(t) && !gemello(t)) scelti.push(t)
  }
  // Se i "puliti" non bastano, si completa fino a 4 con gli altri, nell'ordine originale.
  for (const t of tags) {
    if (scelti.length >= TAG_VISIBILI_MIN) break
    if (!scelti.includes(t) && !slugForzati.has(t.slug)) scelti.push(t)
  }
  // Prima artista + citta', poi gli altri nell'ordine in cui la redazione li ha scritti
  return [...scelti.filter(t => slugForzati.has(t.slug)), ...tags.filter(t => scelti.includes(t) && !slugForzati.has(t.slug))]
}
