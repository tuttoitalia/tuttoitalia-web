// Parametro per l'ad-server (my.tuttoitalia.ch/api/pubblico/banner): '&luogo=it' quando
// il lettore e' in Italia anche se il suo IP e' svizzero (SIM svizzera in roaming,
// posizione italiana scelta a mano). Lo decide lo script nel <head> (lib/zona-head.ts,
// attributo data-paese). Dall'Italia l'ad-server manda solo banner italiani.
// Visualizzazione per paese dal gestionale (Regia del sito, 22.11.2026): lo script nel <head>
// mette in window.__ANT il paese firmato e l'ad-server risponde come per quel paese.
export function luogoBanner(): string {
  try { const a = (window as any).__ANT; if (a) return `&anteprima=${encodeURIComponent(a.p)}&af=${encodeURIComponent(a.f)}` } catch {}
  try { return document.documentElement.getAttribute('data-paese') === 'it' ? '&luogo=it' : '' } catch { return '' }
}

// Parametro '&pagina=<percorso>' per il targeting per pagina dell'ad-server (Mappa banner del
// gestionale, 21.10.2026): il percorso della pagina senza prefisso di lingua (/de /fr /en) e
// senza slash finale, es. /eventi/laura-pausini-ginevra-01-novembre-2026. La prima pagina e' '/'.
export function paginaBanner(pathname: string | null | undefined): string {
  let p = (pathname || '/').split(/[?#]/)[0]
  p = p.replace(/^\/(de|fr|en)(?=\/|$)/, '').replace(/\/+$/, '') || '/'
  return `&pagina=${encodeURIComponent(p)}`
}
