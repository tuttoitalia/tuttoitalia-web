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
// Infinity = nessuna pagina tag indicizzata, come oggi sul live. Per accendere
// le migliori basta cambiare questo numero: 5 fa 358 pagine, 10 ne fa 109.
// Prima di alzarlo davvero conviene unire i tag gemelli, se no si indicizzano
// due pagine che dicono la stessa cosa.
//
// Vale sia per il <meta robots> (app/tag/[slug]) sia per la sitemap
// (app/sitemap.ts): le due cose devono dire la stessa identica cosa.
export const SOGLIA_TAG_INDEX = Infinity
