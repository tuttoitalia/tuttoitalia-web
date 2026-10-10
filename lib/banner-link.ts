// Landing page dei banner di riempimento (lib/banner-placeholder.ts): ogni creativo porta
// all'ultimo articolo del sito su quell'evento (date, luoghi e link ai biglietti).
// Si riconosce l'evento dal nome del file dell'immagine. Nuovo creativo di riempimento =
// aggiungere qui la sua riga. Senza corrispondenza il banner resta senza link.
const LANDING: { file: RegExp; href: string }[] = [
  { file: /brignano/i, href: '/news/enrico-brignano-porta-bello-di-mamma-in-svizzera-le-date-di-berna-e-zurigo' },
  { file: /savoretti/i, href: '/news/jack-savoretti-torna-a-zurigo-per-lunica-data-svizzera-del-tour-2026' },
  { file: /afterhours/i, href: '/news/gli-afterhours-arrivano-a-zurigo-il-26-gennaio-2027-al-volkshaus-per-il-quello-che-non-ce---tour-2027' },
  { file: /morricone/i, href: '/news/the-best-of-ennio-morricone-in-concert-2026-un-tributo-sinfonico-al-genio-del-cinema' },
  { file: /gvg2026|verdi/i, href: '/news/il-grande-gala-giuseppe-verdi-fa-tappa-in-svizzera-a-fine-dicembre-2026' },
  { file: /ramaz{1,2}ott/i, href: '/news/eros-ramazzotti-rinvia-il-tour-mondiale-al-2027-e-al-2028-la-svizzera-aspetta-zurigo-e-los' },
  { file: /pausini/i, href: '/news/laura-pausini-annuncia-il-grande-ritorno-due-concerti-in-svizzera-nel-2026-zurigo-e-ginevra' },
  { file: /il-volo/i, href: '/news/il-volo-annuncia-la-data-di-zurigo-nel-world-tour-2026-2027' },
]

export function linkSegnaposto(src: string): string | null {
  const nome = src.split('/').pop() || ''
  return LANDING.find(l => l.file.test(nome))?.href ?? null
}

// REGOLA: un banner non esce mai nella pagina che parla dello stesso evento/artista
// (es. il banner di Laura Pausini nella scheda del concerto di Laura Pausini, 10.10.2026).
// Vale per segnaposto, campagne del gestionale e sfondi. Il banner e' "dello stesso
// argomento" se porta proprio a questa pagina, oppure se il suo file/link e il percorso
// della pagina contengono lo stesso evento (le chiavi di LANDING qui sopra).
export function stessoArgomento(pagina: string | null | undefined, ...banner: (string | null | undefined)[]): boolean {
  if (!pagina) return false
  const p = pagina.replace(/\/+$/, '').toLowerCase()
  const testi = banner.filter(Boolean) as string[]
  for (const t of testi) {
    let dest = t
    try { dest = new URL(t, 'https://www.tuttoitalia.ch').pathname } catch { /* non e' un link */ }
    if (dest.replace(/\/+$/, '').toLowerCase() === p) return true
  }
  const link = testi.map(t => linkSegnaposto(t)).find(Boolean)
  if (link && link.replace(/\/+$/, '').toLowerCase() === p) return true
  return LANDING.some(l => l.file.test(p) && testi.some(t => l.file.test(t)))
}
