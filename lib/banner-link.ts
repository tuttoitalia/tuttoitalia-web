import impostazioni from '@/content/impostazioni.json'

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

// Link scelto nel gestionale per ogni segnaposto (Campagne > Banner segnaposto, 28.10.2026):
// { <url immagine>: { url, nuovaScheda } }. Vale piu' delle landing qui sopra.
type LinkGestionale = Record<string, { url?: string; nuovaScheda?: boolean }>
const DAL_GESTIONALE: LinkGestionale = ((impostazioni as { bannerSegnapostoLink?: LinkGestionale | null }).bannerSegnapostoLink) || {}

export function linkSegnaposto(src: string): string | null {
  const scelto = DAL_GESTIONALE[src]?.url
  if (scelto && /^(https?:\/\/|\/)/i.test(scelto)) return scelto
  const nome = src.split('/').pop() || ''
  return LANDING.find(l => l.file.test(nome))?.href ?? null
}
/** Il link del segnaposto si apre in una nuova scheda? Con un link scelto nel gestionale si',
 *  salvo scelta diversa; le landing interne di riserva restano nella stessa scheda. */
export function nuovaSchedaSegnaposto(src: string): boolean {
  const g = DAL_GESTIONALE[src]
  return !!g?.url && g.nuovaScheda !== false
}

// REGOLA: un banner non esce mai nella pagina che parla dello stesso evento/artista
// (es. il banner di Laura Pausini nella scheda del concerto di Laura Pausini, 10.10.2026).
// Vale per segnaposto, campagne del gestionale e sfondi. Il banner e' "dello stesso
// argomento" se porta proprio a questa pagina, oppure se il suo file/link e il percorso
// della pagina contengono lo stesso evento (le chiavi di LANDING qui sopra).
export function stessoArgomento(pagina: string | null | undefined, ...banner: (string | null | undefined)[]): boolean {
  if (!pagina) return false
  const p = pagina.replace(/\/+$/, '').toLowerCase()
  // La home ('/' -> '') e le radici di lingua non parlano di un evento preciso: non si
  // filtra nulla. Senza questa riga un banner con link a dominio nudo (pathname '/' -> '')
  // combaciava con la home ('' === '') e veniva tolto, lasciando uscire il segnaposto.
  if (!p) return false
  const testi = banner.filter(Boolean) as string[]
  for (const t of testi) {
    // Solo i link verso tuttoitalia.ch: il sito del cliente (es. https://centrum-garage.ch/)
    // ha percorso "/" come la prima pagina e veniva scartato in home, dove usciva
    // sempre il segnaposto (Cirano, 29.10.2026).
    let u: URL
    try { u = new URL(t, 'https://www.tuttoitalia.ch') } catch { continue }
    if (!/(^|\.)tuttoitalia\.ch$/i.test(u.hostname)) continue
    if (u.pathname.replace(/\/+$/, '').toLowerCase() === p) return true
  }
  const link = testi.map(t => linkSegnaposto(t)).find(Boolean)
  if (link && link.replace(/\/+$/, '').toLowerCase() === p) return true
  return LANDING.some(l => l.file.test(p) && testi.some(t => l.file.test(t)))
}
