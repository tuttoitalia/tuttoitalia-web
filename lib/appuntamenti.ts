import { tuttiAppuntamenti } from './impostazioni'
import { rubricheSorelle, articoloBySlug, traduzioniDi, type Lang } from './content'

// Calendario degli appuntamenti in cima alle rubriche (components/rubrica/AppuntamentiRubrica.tsx).
// Gli appuntamenti si scrivono nel gestionale (Menu & Home sito > Appuntamenti) con la rubrica
// italiana: valgono anche per le sorelle in tedesco, francese e inglese. Il bottone «Dettagli»
// porta all'articolo nella lingua della rubrica se la traduzione c'e', altrimenti all'italiano.

export type AppuntamentoPagina = {
  id: string
  titolo: string
  luogo: string
  href: string | null
  giorni: { data: string; dalle: string; alle: string }[]
}

const oggi = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })

/** Appuntamenti con almeno un giorno da oggi in poi, per la rubrica `slug` (di qualunque lingua). */
export function appuntamentiRubrica(slug: string, lang: Lang): AppuntamentoPagina[] {
  const sorelle = rubricheSorelle(slug)
  const slugIt = sorelle?.it ?? slug
  const da = oggi()
  return tuttiAppuntamenti()
    .filter(a => a.visibile !== false && a.rubrica === slugIt)
    .map(a => {
      const giorni = (a.giorni || []).filter(g => /^\d{4}-\d{2}-\d{2}$/.test(g.data || '')).sort((x, y) => x.data.localeCompare(y.data))
      const tradotto = a.articolo && lang !== 'it' ? traduzioniDi(a.articolo)?.[lang] : undefined
      const art = tradotto ? articoloBySlug(tradotto) : undefined
      const slugArt = art ? art.slug : a.articolo || ''
      return {
        id: a.id,
        // nelle altre lingue il titolo dell'articolo tradotto, se c'e': quello scritto qui e' in italiano
        titolo: (art?.title || a.titolo || '').trim(),
        luogo: (a.luogo || '').trim(),
        href: slugArt ? `/news/${slugArt}` : null,
        giorni: giorni.map(g => ({ data: g.data, dalle: g.dalle || '', alle: g.alle || '' })),
      }
    })
    .filter(a => a.titolo && a.giorni.length && a.giorni[a.giorni.length - 1].data >= da)
    .sort((x, y) => x.giorni[0].data.localeCompare(y.giorni[0].data))
}
