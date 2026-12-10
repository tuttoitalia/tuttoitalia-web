// Specchietto «Informazioni pratiche» a calendario (variante C scelta da Cirano, 13.11.2026).
// Nel gestionale resta testo semplice: <h2>Informazioni pratiche</h2><p><strong>Tour</strong><br>Lunedì 5 aprile 2027<br>Volkshaus - Basilea<br>Apertura porte ore 19.00 | Concerto ore 20.00</p>
// Qui, nella build, le date diventano righe con il foglietto del calendario e la città in grande.
// Se il testo non si lascia leggere (nessuna data riconosciuta) resta com'è.

type Lingua = 'it' | 'de' | 'fr' | 'en'

const TITOLI = /<h2[^>]*>\s*(Informazioni pratiche|Praktische Informationen|Daten und Tickets|Informations pratiques|Practical information)\s*<\/h2>/i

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

// Riga «Prevendita: da giovedì 19 novembre 2026, ore 11.00 su …» (Cirano, 17.11.2026): passata la data
// sparisce dal sito, nel gestionale resta. Il link resta nel bottone «Biglietti».
const INIZIO_PREVENDITA = /^(prevendita|vorverkauf|pr[ée]vente|presale|pre-sale|biglietti|tickets?|billets?|billetterie)\b/i
const PRIMA_DELLA_DATA = /\b(da|dal|dalle|dai|ab|d[èe]s|partir|from|starting|on sale)\b/i
const MESI_RE = [...NUM_MESE.keys()].join('|')
// ora svizzera esatta, con l'ora legale (prima era sempre UTC+1: d'estate la prevendita «apriva» un'ora dopo)
function oraZurigo(y: number, mo: number, d: number, h: number, mi: number): number {
  const ipotesi = Date.UTC(y, mo, d, h, mi)
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(ipotesi)).map(x => [x.type, x.value]))
  const locale = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute)
  return ipotesi - (locale - ipotesi)
}
function dataPrevendita(t: string): Date | null {
  const s = senzaAccenti(t)
  let g = 0, mese: number | undefined, anno = 0, pos = -1
  let m = s.match(new RegExp(`(\\d{1,2})(?:er|st|nd|rd|th)?\\.?\\s+(${MESI_RE})\\.?(?:\\s+(\\d{4}))?`))
  if (m && m.index !== undefined) { g = +m[1]; mese = NUM_MESE.get(m[2]); anno = m[3] ? +m[3] : 0; pos = m.index }
  else {
    m = s.match(new RegExp(`(${MESI_RE})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?(?:\\s+(\\d{4}))?`))
    if (m && m.index !== undefined) { g = +m[2]; mese = NUM_MESE.get(m[1]); anno = m[3] ? +m[3] : 0; pos = m.index }
  }
  if (mese === undefined || pos < 0 || !g) return null
  if (!PRIMA_DELLA_DATA.test(s.slice(Math.max(0, pos - 40), pos))) return null
  const ora = s.slice(pos).match(/\b(\d{1,2})[.:h](\d{2})\b/)
  const h = ora ? +ora[1] : 0, min = ora ? +ora[2] : 0
  const adesso = new Date()
  if (!anno) {
    anno = adesso.getUTCFullYear()
    // senza anno: una data a più di sei mesi nel futuro è dell'anno scorso
    if (Date.UTC(anno, mese, g) - adesso.getTime() > 183 * 864e5) anno--
  }
  const d = new Date(oraZurigo(anno, mese, g, h, min))
  return isNaN(d.getTime()) ? null : d
}
const prevenditaPassata = (p: string) => {
  const t = testo(p)
  if (!INIZIO_PREVENDITA.test(t)) return false
  const d = dataPrevendita(t)
  return !!d && d.getTime() <= Date.now()
}
function togliPrevenditaPassata(html: string): string {
  const t = html.match(TITOLI)
  if (!t || t.index === undefined) return html
  const inizio = t.index + t[0].length
  const resto = html.slice(inizio)
  const k = resto.search(/<h[1-3][\s>]/i)
  const sezione = k >= 0 ? resto.slice(0, k) : resto
  const nuova = sezione.replace(/\s*<p[^>]*>[\s\S]*?<\/p>/gi, p => (prevenditaPassata(p) ? '' : p))
  return nuova === sezione ? html : html.slice(0, inizio) + nuova + (k >= 0 ? resto.slice(k) : '')
}

// Prevendita non ancora aperta (Cirano, 10.12.2026, variante C): il bottone mostra il conto alla rovescia
// (components/ContoPrevendita.tsx) e all'ora di apertura diventa «Biglietti →». Senza JavaScript resta la data.
const ATTESA: Record<Lingua, (g: string, o: string) => string> = {
  it: (g, o) => `Prevendita ${/^(1|8|11)\./.test(g) ? 'dall’' : 'dal '}${g}, ore ${o}`,
  de: (g, o) => `Vorverkauf ab ${g}, ${o} Uhr`,
  fr: (g, o) => `Prévente dès le ${g} à ${o}`,
  en: (g, o) => `Presale from ${g}, ${o}`,
}
const CLESSIDRA = '<svg class="cal-ico" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 7h11"/><path d="M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M6 4v2a6 6 0 1 0 12 0V4a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/></svg>'
function bottoneAttesa(link: string, apre: Date, l: Lingua): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hourCycle: 'h23', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }).formatToParts(apre).map(x => [x.type, x.value]))
  const g = `${+p.day}.${+p.month}.`, o = `${p.hour}.${p.minute}`
  const href = link ? ` href="${esc(link).replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer"` : ''
  return `<a class="cal-bigl cal-attesa" data-apre="${apre.toISOString()}" data-lang="${l}" data-dopo="${ETICHETTA[l]}"${href}>${CLESSIDRA}<span class="cal-cd">${esc(ATTESA[l](g, o))}</span></a>`
}

function disegna(tour: string, date: Data[], linkUnico: string, l: Lingua, linkDi?: (i: number) => string, apre?: Date | null): string {
  const righeHtml = date.map((x, i) => {
    const link = linkDi ? linkDi(i) : linkUnico
    const info = [x.luogo, ...x.info].filter(Boolean).map(s => `<span>${esc(s)}</span>`).join('')
    return `<div class="cal-riga"><div class="cal-foglio"><span class="cal-m">${esc(MESI_CORTI[l][x.d.getUTCMonth()])}</span><span class="cal-n">${x.d.getUTCDate()}</span><span class="cal-g">${esc(GIORNI[l][x.d.getUTCDay()])} ${x.d.getUTCFullYear()}</span></div>`
      + `<div class="cal-testo"><div class="cal-top"><div class="cal-citta">${esc(x.citta)}</div>${apre ? bottoneAttesa(link, apre, l) : link ? `<a class="cal-bigl" href="${esc(link).replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${ETICHETTA[l]} <span aria-hidden="true">→</span></a>` : ''}</div>${info ? `<div class="cal-info">${info}</div>` : ''}</div></div>`
  }).join('')
  return (tour ? `<p class="cal-tour"><strong>${esc(tour)}</strong></p>` : '') + `<div class="info-calendario">${righeHtml}</div>`
}

/** Evento del calendario collegato all'articolo: serve quando il riquadro e' scritto in prosa. */
export type EventoRiquadro = { date: string | null; time?: string | null; doors?: string | null; city?: string | null; venue?: string | null; ticketUrl?: string | null; concerto?: boolean }

// Titolo del riquadro in tedesco (Cirano, 18.11.2026): «Daten und Tickets» anche negli articoli gia' scritti
// Solo se il riquadro parla di un evento (date a calendario, evento collegato o biglietti nel testo): negli altri
// articoli, es. gli orari del consolato, «Daten und Tickets» non c'entra e il titolo diventa «Gut zu wissen».
const PAROLE_EVENTO = /ticket|vorverkauf|konzert|türöffnung|einlass|vorstellung|showbeginn/i
function titoloLingua(html: string, lang: string, evento: boolean): string {
  if (lang !== 'de') return html
  const t = html.match(/(<h2[^>]*>\s*)(?:Praktische Informationen|Daten und Tickets)(\s*<\/h2>)/i)
  if (!t || t.index === undefined) return html
  const dopo = html.slice(t.index + t[0].length)
  const k = dopo.search(/<h[1-3][\s>]/i)
  const eEvento = evento || PAROLE_EVENTO.test(testo(k >= 0 ? dopo.slice(0, k) : dopo))
  return html.slice(0, t.index) + t[1] + (eEvento ? 'Daten und Tickets' : 'Gut zu wissen') + t[2] + dopo
}

export function dateACalendario(html: string, lang: string, eventi: EventoRiquadro[] = []): string {
  let r = calendario(html, lang)
  if (r === html && eventi.length) r = calendarioDaEventi(html, lang, eventi)
  return titoloLingua(r === html ? togliPrevenditaPassata(html) : r, lang, r !== html || eventi.length > 0)
}

// Riquadro scritto in prosa («Freitag, 29. Oktober 2027, Hallenstadion Zürich. Türöffnung um…»): le righe
// non si lasciano leggere, quindi il calendario si disegna con i dati dell'evento collegato (18.11.2026).
// Resta com'e' se annuncia una prevendita non ancora aperta: quella data sta solo nel testo.
const ORARI: Record<Lingua, { porte: (o: string) => string; concerto: (o: string) => string; inizio: (o: string) => string }> = {
  it: { porte: o => `Porte ${o}`, concerto: o => `Concerto ${o}`, inizio: o => `Inizio ${o}` },
  de: { porte: o => `Türöffnung ${o} Uhr`, concerto: o => `Konzert um ${o} Uhr`, inizio: o => `Beginn um ${o} Uhr` },
  fr: { porte: o => `Portes ${o}`, concerto: o => `Concert à ${o}`, inizio: o => `Début à ${o}` },
  en: { porte: o => `Doors ${o}`, concerto: o => `Concert ${o}`, inizio: o => `Start ${o}` },
}
const oraPunto = (o?: string | null) => { const m = o?.match(/^(\d{1,2}):(\d{2})/); return m ? `${m[1]}.${m[2]}` : '' }
function calendarioDaEventi(html: string, lang: string, eventi: EventoRiquadro[]): string {
  const l: Lingua = (['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lingua
  const t = html.match(TITOLI)
  if (!t || t.index === undefined) return html
  const inizio = t.index + t[0].length
  const re = /\s*<p[^>]*>([\s\S]*?)<\/p>/iy
  re.lastIndex = inizio
  let fine = inizio, n = 0, tour = ''
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const d = dataPrevendita(testo(m[1]))
    if (d && d.getTime() > Date.now()) return html
    if (!n) { const forte = m[1].match(/^\s*<(?:strong|b)>([\s\S]*?)<\/(?:strong|b)>/i); if (forte) tour = testo(forte[1]).replace(/[:,]\s*$/, '') }
    fine = re.lastIndex; n++
  }
  if (!n || n > 4 || tour.length > 90) return html
  const validi = eventi.filter(e => e.date && e.city && e.city.length <= 40).slice(0, 12)
  if (!validi.length) return html
  const date: Data[] = []
  for (const e of validi) {
    const d = new Date(`${e.date}T12:00:00Z`)
    if (isNaN(d.getTime())) return html
    const porte = oraPunto(e.doors), ora = oraPunto(e.time)
    date.push({ d, luogo: e.venue || '', citta: e.city!, info: [porte ? ORARI[l].porte(porte) : '', ora ? (e.concerto ? ORARI[l].concerto(ora) : ORARI[l].inizio(ora)) : ''].filter(Boolean) })
  }
  const linkDi = (i: number) => { const u = validi[i].ticketUrl || ''; return /^https?:\/\//i.test(u) ? u : '' }
  return html.slice(0, inizio) + disegna(tour, date, '', l, linkDi) + html.slice(fine)
}

function calendario(html: string, lang: string): string {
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
  let apre: Date | null = null
  while ((m = re.exec(html))) {
    if (eBiglietti(m[0].trim())) {
      const p = m[0].trim()
      const a = p.match(/<a\s[^>]*>/i)
      const href = a ? hrefDi(a[0]) : ''
      if (/^https?:\/\//i.test(href)) { link = href; if (SOLO_LINK.test(p)) fineBiglietti = re.lastIndex }
      if (prevenditaPassata(p)) fineBiglietti = re.lastIndex
      else if (INIZIO_PREVENDITA.test(testo(p))) { const d = dataPrevendita(testo(p)); if (d && d.getTime() > Date.now()) apre = d }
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

  const blocco = disegna(tour, date, link, l, undefined, apre)
  return html.slice(0, inizio) + blocco + html.slice(fineBiglietti > 0 ? fineBiglietti : fine)
}
