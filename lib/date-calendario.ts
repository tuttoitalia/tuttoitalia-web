// Specchietto «Informazioni pratiche» a calendario (variante C scelta da Cirano, 13.11.2026).
// Nel gestionale resta testo semplice: <h2>Informazioni pratiche</h2><p><strong>Tour</strong><br>Lunedì 5 aprile 2027<br>Volkshaus - Basilea<br>Apertura porte ore 19.00 | Concerto ore 20.00</p>
// Qui, nella build, le date diventano righe con il foglietto del calendario e la città in grande.
// Se il testo non si lascia leggere (nessuna data riconosciuta) resta com'è.

type Lingua = 'it' | 'de' | 'fr' | 'en'

const TITOLI = /<h2[^>]*>\s*(Informazioni pratiche|Praktische Informationen|Informations pratiques|Practical information)\s*<\/h2>/i

const MESI: Record<Lingua, string[]> = {
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const GIORNI: Record<Lingua, string[]> = {
  it: ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'],
  de: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  fr: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
}

const senzaAccenti = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
// Tutti i nomi dei mesi, in ogni lingua, verso il numero del mese
const NUM_MESE = new Map<string, number>()
for (const l of Object.keys(MESI) as Lingua[]) MESI[l].forEach((m, i) => NUM_MESE.set(senzaAccenti(m), i))
NUM_MESE.set('marz', 2); NUM_MESE.set('maerz', 2)

const testo = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function leggiData(riga: string): Date | null {
  const m = senzaAccenti(riga).match(/(\d{1,2})(?:er|st|nd|rd|th)?\.?\s+([a-z]+)\.?\s+(\d{4})/)
  if (!m) return null
  const mese = NUM_MESE.get(m[2])
  if (mese === undefined) return null
  const d = new Date(Date.UTC(Number(m[3]), mese, Number(m[1]), 12))
  return isNaN(d.getTime()) ? null : d
}

const eBiglietti = (p: string) => /<a\s/i.test(p) || /^(<[^>]+>)*\s*(prevendita|biglietti|acquista|vorverkauf|tickets?|billets?|billetterie|pr[ée]vente)/i.test(p.replace(/^<p[^>]*>/i, ''))

function pulisciOrario(s: string, lang: Lingua): string {
  let t = s.trim()
  if (lang === 'it') t = t.replace(/^apertura porte/i, 'Porte').replace(/\bore\s+/gi, '')
  return t ? t[0].toUpperCase() + t.slice(1) : t
}

type Data = { d: Date; luogo: string; citta: string; info: string[] }

// Bottone «Biglietti» a destra della città (variante G, Cirano 15.11.2026): il link del paragrafo dei
// biglietti subito dopo le date. Se il paragrafo e' solo «Biglietti: su <link>» sparisce, altrimenti resta.
const ETICHETTA: Record<Lingua, string> = { it: 'Biglietti', de: 'Tickets', fr: 'Billets', en: 'Tickets' }
const SOLO_LINK = /^<p[^>]*>\s*(?:<(?:strong|b)>)?\s*(?:biglietti|prevendita|tickets?|vorverkauf|billets?|billetterie|pr[ée]vente)\s*:?\s*(?:<\/(?:strong|b)>)?\s*:?\s*(?:su|auf|bei|sur|on|at)?\s*<a\s[^>]*>[\s\S]*?<\/a>\s*\.?\s*<\/p>$/i
const hrefDi = (tag: string) => tag.match(/href\s*=\s*"([^"]*)"/i)?.[1]?.replace(/&amp;/g, '&') || ''
// mese corto nel foglio del calendario: «NOVEMBRE» non ci stava e andava a capo
const MESI_CORTI: Record<Lingua, string[]> = {
  it: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
  de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  fr: ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

export function dateACalendario(html: string, lang: string): string {
  const l: Lingua = (['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lingua
  const t = html.match(TITOLI)
  if (!t || t.index === undefined) return html
  const inizio = t.index + t[0].length
  // I paragrafi subito dopo il titolo, fino ai biglietti o a un altro elemento
  const re = /\s*<p[^>]*>([\s\S]*?)<\/p>/iy
  re.lastIndex = inizio
  let fine = inizio
  const righe: string[] = []
  let m: RegExpExecArray | null
  let link = '', fineBiglietti = -1
  while ((m = re.exec(html))) {
    if (eBiglietti(m[0].trim())) {
      const p = m[0].trim()
      const a = p.match(/<a\s[^>]*>/i)
      const href = a ? hrefDi(a[0]) : ''
      if (/^https?:\/\//i.test(href)) { link = href; if (SOLO_LINK.test(p)) fineBiglietti = re.lastIndex }
      break
    }
    for (const r of m[1].split(/<br\s*\/?>/i)) {
      const pulita = testo(r)
      if (pulita) righe.push(pulita)
    }
    fine = re.lastIndex
  }
  if (!righe.length) return html

  let tour = ''
  const date: Data[] = []
  for (const r of righe) {
    const d = leggiData(r)
    // Solo lo specchietto a righe brevi: una frase lunga (testo in prosa) lascia tutto com'è
    if (r.length > 90) return html
    if (d && r.length > 45) return html
    if (d) { date.push({ d, luogo: '', citta: '', info: [] }); continue }
    const ultima = date[date.length - 1]
    if (!ultima) { if (!tour) tour = r; else return html; continue }
    if (!ultima.citta && !/\d{1,2}[.:]\d{2}/.test(r)) {
      const k = Math.max(r.lastIndexOf(' - '), r.lastIndexOf(' – '))
      if (k > 0) { ultima.luogo = r.slice(0, k).trim(); ultima.citta = r.slice(k + 3).trim() } else ultima.citta = r
      continue
    }
    ultima.info.push(...r.split('|').map(x => pulisciOrario(x, l)).filter(Boolean))
  }
  if (!date.length || date.some(x => !x.citta || x.citta.length > 40)) return html

  const righeHtml = date.map(x => {
    const info = [x.luogo, ...x.info].filter(Boolean).map(s => `<span>${esc(s)}</span>`).join('')
    return `<div class="cal-riga"><div class="cal-foglio"><span class="cal-m">${esc(MESI_CORTI[l][x.d.getUTCMonth()])}</span><span class="cal-n">${x.d.getUTCDate()}</span><span class="cal-g">${esc(GIORNI[l][x.d.getUTCDay()])} ${x.d.getUTCFullYear()}</span></div>`
      + `<div class="cal-testo"><div class="cal-top"><div class="cal-citta">${esc(x.citta)}</div>${link ? `<a class="cal-bigl" href="${esc(link).replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${ETICHETTA[l]} <span aria-hidden="true">→</span></a>` : ''}</div>${info ? `<div class="cal-info">${info}</div>` : ''}</div></div>`
  }).join('')
  const blocco = (tour ? `<p class="cal-tour"><strong>${esc(tour)}</strong></p>` : '') + `<div class="info-calendario">${righeHtml}</div>`
  return html.slice(0, inizio) + blocco + html.slice(fineBiglietti > 0 ? fineBiglietti : fine)
}
