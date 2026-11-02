// Il primo del mese si scrive con l'ordinale (richiesta di Cirano, 02.11.2026):
//   it "1° novembre 2026" · fr "1er novembre 2026" · en "1st November 2026" · de "1. November" (gia' cosi')
// toLocaleDateString scrive "1 novembre": qui lo si corregge in un punto solo. Il modulo, importato
// dai componenti che scrivono date con il nome del mese, sistema Date.prototype.toLocaleDateString
// e toLocaleString sia nella build sia nel browser (stesso testo in entrambi: niente errori di idratazione).
// Le date solo numeriche (01.11.2026, 2026-11-01) e il giorno da solo nelle tessere restano come sono.

type Lingua = 'it' | 'de' | 'fr' | 'en'

const ORD: Partial<Record<Lingua, string>> = { it: '1°', fr: '1er', en: '1st' }

const linguaDi = (locale: string | string[] | undefined): Lingua | null => {
  const l = (Array.isArray(locale) ? locale[0] : locale || '').toLowerCase().slice(0, 2)
  return l === 'it' || l === 'fr' || l === 'en' || l === 'de' ? l : null
}

/** "1 novembre" -> "1° novembre", "1 novembre" -> "1er novembre", "1 November" -> "1st November". */
export function primoDelMese(testo: string, lingua: string | null | undefined): string {
  const o = ORD[(lingua || '').slice(0, 2).toLowerCase() as Lingua]
  if (!o || !testo) return testo
  // "1" isolato seguito dal nome del mese: "1 novembre", "sabato 1 nov." (l'inglese e' en-GB: "1 November")
  // (\s in JavaScript comprende anche gli spazi non divisibili che Intl mette tra giorno e mese)
  return testo.replace(/(^|[\s(])1(\s+)(?=\p{L})/gu, `$1${o}$2`)
}

/** Numero del giorno da scrivere davanti al mese: 1 -> "1°" / "1er" / "1st", gli altri invariati. */
export function giornoOrd(g: number, lingua: string | null | undefined): string {
  return g === 1 ? ORD[(lingua || '').slice(0, 2).toLowerCase() as Lingua] || '1' : String(g)
}

const G = globalThis as { __primoDelMese?: boolean }
if (!G.__primoDelMese) {
  G.__primoDelMese = true
  const conMese = (o?: Intl.DateTimeFormatOptions) =>
    !!o && (o.month === 'long' || o.month === 'short') && o.day === 'numeric'
  const dLDS = Date.prototype.toLocaleDateString
  const dLS = Date.prototype.toLocaleString
  Date.prototype.toLocaleDateString = function (this: Date, loc?: string | string[], o?: Intl.DateTimeFormatOptions) {
    const s = dLDS.call(this, loc, o)
    return conMese(o) ? primoDelMese(s, linguaDi(loc)) : s
  }
  Date.prototype.toLocaleString = function (this: Date, loc?: string | string[], o?: Intl.DateTimeFormatOptions) {
    const s = dLS.call(this, loc, o)
    return conMese(o) ? primoDelMese(s, linguaDi(loc)) : s
  }
}
