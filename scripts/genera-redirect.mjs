// Scrive le regole di redirect 301 nell'.htaccess del sito, leggendole dalla tabella
// web_redirect (gestite da /admin/sito/redirect nel gestionale). Gira nel rebuild DOPO
// `next build`, agendo su out/.htaccess (copiato da public/.htaccess). Idempotente:
// sostituisce solo il blocco fra i marker. Scrive anche out/tag-rimandati.json per
// public/pagina-persa.php (vedi mappaTag, 30.11.2026).
//
// Env: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (come sync_nuovo_sito.mjs).
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const HT = path.join(ROOT, 'out', '.htaccess')
const START = '# === REDIRECT ARTICOLI (generati dal gestionale, non modificare a mano) ==='
const END = '# === FINE REDIRECT ARTICOLI ==='

// stessa logica del pannello: uno slug "nudo" diventa /news/<slug>
function percorso(v) {
  // un indirizzo del sito incollato per intero (https://www.tuttoitalia.ch/news/x) vale
  // come percorso: altrimenti la RewriteRule "^https://..." non scatta mai
  const s = String(v || '').trim().replace(/^https?:\/\/(www\.)?tuttoitalia\.ch(?=\/|$)/i, '')
  if (/^https?:\/\//i.test(s)) return s
  const clean = s.replace(/^\/+|\/+$/g, '')
  if (!clean) return '/'
  return clean.includes('/') ? '/' + clean : '/news/' + clean
}
// pattern regex per RewriteRule: percorso senza slash iniziale, caratteri speciali escapati
function patternDa(v) {
  const p = percorso(v).replace(/^\/+/, '')
  return p.replace(/[.\\+*?^$()[\]{}|]/g, '\\$&')
}

// Tag gemelli: /tags/<variante> e /tag/<variante> -> /tags/<canonico> con UN solo 301.
// Il blocco sta prima della regola #3 (che serve i file .html): sul server restano le
// pagine .html delle varianti dei deploy precedenti, e senza questo ordine vincerebbero.
// Le regole Webflow scritte a mano piu' sotto (#3b) che puntano a una variante vengono
// anticipate qui verso il canonico, cosi' anche loro fanno un salto solo.
const escRe = s => s.replace(/[.\\+*?^$()[\]{}|]/g, '\\$&')
function regoleTag(ht) {
  let alias = []
  try { alias = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'tag-alias.json'), 'utf8')) } catch { return [] }
  const mappa = new Map(alias.filter(a => a?.alias_slug && a.canonico_slug && a.alias_slug !== a.canonico_slug).map(a => [a.alias_slug, a.canonico_slug]))
  const ok = s => /^[a-z0-9-]+$/.test(s)
  const out = []
  for (const [da, a] of mappa) if (ok(da) && ok(a)) out.push(`RewriteRule ^tags?/${da}/?$ /tags/${a} [L,R=301]`)
  for (const m of ht.matchAll(/^RewriteRule \^tags\/(\S+?)\/\?\$ \/tags\/([a-z0-9-]+) \[L,R=301\]\r?$/gm)) {
    const da = m[1].replace(/\\/g, '')
    if (!mappa.has(da) && mappa.has(m[2])) out.push(`RewriteRule ^tags?/${escRe(da)}/?$ /tags/${mappa.get(m[2])} [L,R=301]`)
  }
  return out
}

// Pagine galleria /foto/<slug> (e /de /fr /en) che c'erano online e che la build non ha piu', per
// esempio con la spunta «Non far comparire le foto nella galleria» del gestionale (03.11.2026):
// 301 verso l'articolo /news/<slug>, se l'articolo c'e'. unzip.php non cancella, quindi il file
// vecchio resta sul server: la regola sta nel blocco generato, prima della #3 che serve i .html.
// Le pagine gia' rimandate viaggiano nel manifest (fotoRimandate), cosi' la regola resta anche nei
// deploy dopo, quando il manifest online non elenca piu' la pagina; se la galleria torna nella
// build la regola si toglie da sola.
// L'elenco cresce soltanto (30.11.2026): fotoRimandate online era vuoto e 300 gallerie tolte dalla build (file del
// 3-16.11) rispondevano ancora 200 senza 301 (ora in content/redirect-manuali.json). Bastava un deploy con il manifest online
// illeggibile, o una galleria il cui articolo mancava per un giro, per perderle per sempre. Ora una galleria tolta
// resta in memoria anche quando la regola per il momento non si puo' scrivere (galleria tornata nella build, articolo
// assente) e, se il manifest online non si legge, vale la memoria copiata da solo-cambiati.mjs nel manifest nuovo.
const FOTO = /^((?:de|fr|en)\/)?foto\/([^/]+)\.html$/
async function regoleFoto() {
  const man = path.join(ROOT, 'out', '_deploy-manifest.next.json')
  let nuovo
  try { nuovo = JSON.parse(fs.readFileSync(man, 'utf8')) } catch { return [] }
  if (!nuovo?.file) return []
  let online = null
  try {
    const r = await fetch('https://www.tuttoitalia.ch/deploy-manifest.json', { signal: AbortSignal.timeout(20000), headers: { 'Cache-Control': 'no-cache' } })
    if (r.ok) online = await r.json()
  } catch { /* niente manifest online */ }
  if (!online?.file) console.log('[redirect] manifest online assente: gallerie tolte solo dalla memoria del manifest nuovo')
  const elenco = x => (Array.isArray(x) ? x : []).filter(p => typeof p === 'string' && FOTO.test(p))
  const memoria = new Set([...elenco(nuovo.fotoRimandate), ...elenco(online?.fotoRimandate)])
  for (const p of Object.keys(online?.file || {})) if (FOTO.test(p) && !Object.hasOwn(nuovo.file, p)) memoria.add(p)
  const righe = []
  for (const p of [...memoria].sort()) {
    const m = FOTO.exec(p)
    if (Object.hasOwn(nuovo.file, p)) continue
    if (!/^[a-z0-9-]+$/i.test(m[2]) || !Object.hasOwn(nuovo.file, `news/${m[2]}.html`)) continue
    righe.push(`RewriteRule ^${m[1] || ''}foto/${m[2]}/?$ /news/${m[2]} [L,R=301]`)
  }
  nuovo.fotoRimandate = [...memoria].sort()
  fs.writeFileSync(man, JSON.stringify(nuovo))
  return righe
}

// Schede evento che cambiano indirizzo (13.11.2026). Lo slug nasce da titolo, citta' e data: quando la citta'
// viene corretta nel gestionale (zurigo -> zurich, vienna -> wien) la scheda cambia slug e il vecchio indirizzo,
// gia' noto a Google, finiva in 404 (Search Console: 1.043 pagine «Non trovata»). Qui, per ogni scheda online
// che la build non ha piu', si cerca nella stessa lingua la scheda con la stessa data e lo stesso soggetto
// (almeno meta' delle parole in comune) e si scrive un 301. Le coppie viaggiano nel manifest (eventiRimandati)
// come per le gallerie, perche' dal deploy dopo la pagina vecchia non e' piu' nel manifest online.
// In piu' content/redirect-manuali.json: coppie trovate a mano dai rapporti di Search Console (anche articoli).
// Mai una regola da una pagina che esiste o verso una che non esiste.
const EVENTO = /^((?:de|fr|en)\/)?eventi\/([a-z0-9-]+)\.html$/
const DATA_SLUG = /-(\d{2}-[a-z]+-\d{4})$/
// La citta' nello slug cambia lingua avanti e indietro (lausanne/losanna, stuttgart/stoccarda,
// munchen/monaco-di-baviera, wien/vienna, bremen/brema): per il confronto conta una sola forma (27.11.2026).
const CITTA_MULTI = [['monaco-di-baviera', 'munchen'], ['san-gallo', 'stgallen'], ['st-gallen', 'stgallen'], ['sankt-gallen', 'stgallen'], ['la-chaux-de-fonds', 'chauxdefonds'], ['frankfurt-am-main', 'frankfurt'], ['offenbach-am-main', 'offenbach']]
const CITTA = Object.fromEntries([
  ['zurigo', 'zurich'], ['zuerich', 'zurich'], ['ginevra', 'geneve'], ['genf', 'geneve'], ['geneva', 'geneve'], ['basilea', 'basel'], ['bale', 'basel'],
  ['berna', 'bern'], ['berne', 'bern'], ['lucerna', 'luzern'], ['lucerne', 'luzern'], ['losanna', 'lausanne'], ['zugo', 'zug'], ['bienne', 'biel'], ['bienna', 'biel'],
  ['stoccarda', 'stuttgart'], ['muenchen', 'munchen'], ['munich', 'munchen'], ['vienna', 'wien'], ['vienne', 'wien'], ['brema', 'bremen'],
  ['colonia', 'koln'], ['koeln', 'koln'], ['cologne', 'koln'], ['francoforte', 'frankfurt'], ['amburgo', 'hamburg'], ['berlino', 'berlin'], ['norimberga', 'nurnberg'],
  ['dusseldorf', 'duesseldorf'], ['salisburgo', 'salzburg'], ['bruxelles', 'brussel'], ['brussels', 'brussel'], ['parigi', 'paris'], ['londra', 'london'], ['lione', 'lyon'],
  ['friburgo', 'fribourg'], ['freiburg', 'fribourg'], ['coira', 'chur'], ['sciaffusa', 'schaffhausen'], ['soletta', 'solothurn'], ['neuchatel', 'neuchatel'], ['neuenburg', 'neuchatel'],
])
const normSlug = s => CITTA_MULTI.reduce((x, [da, a]) => x.replace(new RegExp(`(^|-)${da}(?=-|$)`, 'g'), `$1${a}`), s)
const parole = s => normSlug(s.replace(DATA_SLUG, '')).split('-').filter(w => w.length > 2).map(w => CITTA[w] || w)
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
const giorno = s => { const m = s.match(/-(\d{2})-([a-z]+)-(\d{4})$/); const i = m ? MESI.indexOf(m[2]) : -1; return i < 0 ? null : Date.UTC(+m[3], i, +m[1]) }
// Data spostata: solo verso una data vicina, al massimo due mesi prima o 400 giorni dopo (le date rinviate di Eros
// Ramazzotti si sono spostate di undici mesi). Senza limite si finiva su un concerto diverso dello stesso artista nella
// stessa citta': Massimo Ranieri Lugano 28.11.2026 sul 05.05.2024, i concerti tolti del 2015-2017 su date del 2009,
// 2011, 2018 e 2024. Google tratta un 301 verso una pagina diversa come un 404 (30.11.2026). Stessa regola in
// public/pagina-persa.php.
const SPOSTATA_PRIMA = 62 * 864e5, SPOSTATA_DOPO = 400 * 864e5
function abbinaEvento(slug, candidati) {
  const d = slug.match(DATA_SLUG)?.[1]
  if (!d) return null
  const t = new Set(parole(slug))
  let best = null, bs = 0
  for (const c of candidati) {
    if (!c.endsWith('-' + d) || c === slug) continue
    const tt = parole(c)
    const s = tt.filter(w => t.has(w)).length / Math.max(t.size, tt.length, 1)
    if (s > bs) { bs = s; best = c }
  }
  if (bs >= 0.5) return best
  // Data spostata (tour rinviati: Eros Ramazzotti da ottobre 2026 a settembre 2027): stessa scheda solo se
  // titolo e citta' coincidono parola per parola; fra piu' date si prende la piu' vicina (27.11.2026), purche'
  // dentro SPOSTATA_PRIMA / SPOSTATA_DOPO (30.11.2026).
  const g = giorno(slug), chiave = [...t].sort().join('-')
  let vicino = null, dist = Infinity
  for (const c of candidati) {
    if (c === slug || [...new Set(parole(c))].sort().join('-') !== chiave) continue
    const gc = giorno(c)
    if (g == null || gc == null || gc < g - SPOSTATA_PRIMA || gc > g + SPOSTATA_DOPO) continue
    const dd = Math.abs(gc - g)
    if (dd < dist) { dist = dd; vicino = c }
  }
  return vicino
}
async function regoleEventi() {
  const man = path.join(ROOT, 'out', '_deploy-manifest.next.json')
  let nuovo
  try { nuovo = JSON.parse(fs.readFileSync(man, 'utf8')) } catch { return [] }
  if (!nuovo?.file) return []
  const esiste = rel => Object.hasOwn(nuovo.file, rel)
  const perLingua = new Map()
  for (const p of Object.keys(nuovo.file)) {
    const m = EVENTO.exec(p)
    if (m) (perLingua.get(m[1] || '') || perLingua.set(m[1] || '', []).get(m[1] || '')).push(m[2])
  }
  if (!perLingua.get('')?.length) { console.log('[redirect] build senza schede evento: nessuna regola eventi'); return [] }
  let online = null
  try {
    const r = await fetch('https://www.tuttoitalia.ch/deploy-manifest.json', { signal: AbortSignal.timeout(20000), headers: { 'Cache-Control': 'no-cache' } })
    if (r.ok) online = await r.json()
  } catch { /* niente manifest online */ }
  // Le schede senza versione tedesca, francese o inglese (artisti non italiani, come Dicht & Ergreifend)
  // esistono solo in italiano: se nella lingua non c'e' nulla si cerca fra le schede italiane (27.11.2026).
  // Prima di tutto la scheda italiana con lo stesso indirizzo (30.11.2026): e' la stessa scheda, rimasta senza la
  // traduzione perche' l'evento e' passato in archivio. abbinaEvento() salta per costruzione lo slug uguale, quindi
  // /fr/eventi/massimo-ranieri-lugano-28-novembre-2026 finiva sul concerto del 05.05.2024.
  const trova = (slug, pref) => {
    if (pref && esiste(`eventi/${slug}.html`)) return `eventi/${slug}`
    const a = abbinaEvento(slug, perLingua.get(pref) || [])
    if (a) return `${pref}eventi/${a}`
    const it = pref ? abbinaEvento(slug, perLingua.get('') || []) : null
    return it ? `eventi/${it}` : null
  }
  const coppie = new Map() // percorso vecchio (senza / iniziale, senza .html) -> percorso nuovo
  // memoria: quella online e, se il manifest online non si legge, quella copiata da solo-cambiati.mjs (30.11.2026)
  for (const fonte of [nuovo.eventiRimandati, online?.eventiRimandati]) {
    for (const x of Array.isArray(fonte) ? fonte : []) if (x?.da && x?.a) coppie.set(x.da, x.a)
  }
  for (const p of Object.keys(online?.file || {})) {
    const m = EVENTO.exec(p)
    if (!m || esiste(p) || coppie.has(p.replace(/\.html$/, ''))) continue
    const a = trova(m[2], m[1] || '')
    if (a) coppie.set(p.replace(/\.html$/, ''), a)
  }
  let manuali = []
  try { manuali = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'redirect-manuali.json'), 'utf8')).redirect || [] } catch {}
  for (const x of manuali) if (x?.da && x?.a) coppie.set(String(x.da).replace(/^\/+/, ''), String(x.a).replace(/^\/+/, ''))
  const ok = s => /^[a-z0-9/-]+$/.test(s)
  // Una coppia la cui scheda di arrivo ha cambiato indirizzo a sua volta (citta' tornata a un'altra lingua,
  // data spostata) veniva scartata e il vecchio indirizzo tornava 404: si cerca di nuovo la scheda
  // attuale, prima a partire dall'arrivo e poi dall'indirizzo vecchio (27.11.2026).
  const senzaLingua = a => a.replace(/^(?:de|fr|en)\//, '')
  // Una coppia in memoria (non manuale) fra due schede con la data fuori da SPOSTATA_PRIMA / SPOSTATA_DOPO viene dalla
  // vecchia regola senza limite (Massimo Ranieri Lugano 2026 -> 2024): si cerca di nuovo come se fosse nuova e, se non
  // si trova niente, la coppia sparisce (30.11.2026).
  const manuale = new Set(manuali.map(x => String(x?.da || '').replace(/^\/+/, '')))
  const SCHEDA = /^((?:de|fr|en)\/)?eventi\/([a-z0-9-]+)$/
  const fuoriFinestra = (da, a) => {
    if (manuale.has(da) || !SCHEDA.test(da) || !SCHEDA.test(a)) return false
    const g = giorno(da), ga = giorno(a)
    return g != null && ga != null && (ga < g - SPOSTATA_PRIMA || ga > g + SPOSTATA_DOPO)
  }
  for (const [da, a] of coppie) {
    const arrivo = esiste(`${a}.html`) || esiste(`${senzaLingua(a)}.html`)
    const sbagliata = arrivo && fuoriFinestra(da, a)
    if (arrivo && !sbagliata) continue
    let trovata = null
    for (const p of sbagliata ? [da] : [a, da]) {
      const m = SCHEDA.exec(p)
      trovata = m && trova(m[2], m[1] || '')
      if (trovata) break
    }
    if (trovata) coppie.set(da, trovata)
    else if (sbagliata) coppie.delete(da)
  }
  const righe = [], tenute = []
  for (const [da, a0] of [...coppie].sort()) {
    // traduzione sparita di una scheda che in italiano c'e' ancora con lo stesso indirizzo: si va li', qualunque
    // cosa dicesse la coppia, cosi' anche una coppia sbagliata gia' salvata in eventiRimandati si corregge (30.11.2026)
    const stessa = /^(?:de|fr|en)\/(eventi\/[a-z0-9-]+)$/.exec(da)?.[1]
    // arrivo in una lingua che per quella scheda non c'e': si va alla scheda italiana
    const a = stessa && esiste(`${stessa}.html`) ? stessa : esiste(`${a0}.html`) ? a0 : senzaLingua(a0)
    if (!ok(da) || !ok(a) || esiste(`${da}.html`) || !esiste(`${a}.html`)) continue
    tenute.push({ da, a })
    righe.push(`RewriteRule ^${da}/?$ /${a} [L,R=301]`)
  }
  // link relativi rimasti nei testi: /eventi/www.tuttoitalia.ch/news/<slug> -> /news/<slug>
  righe.push('RewriteRule ^(?:(?:de|fr|en)/)?eventi/www\\.tuttoitalia\\.ch/(news/[a-z0-9-]+)/?$ /$1 [L,R=301]')
  nuovo.eventiRimandati = tenute.filter(x => !manuali.some(m => String(m.da).replace(/^\/+/, '') === x.da))
  fs.writeFileSync(man, JSON.stringify(nuovo))
  return righe
}

// Tag di Webflow senza pagina che erano legati a un articolo ancora online (30.11.2026: 39 dei 106 tag Webflow in 410
// di Search Console). La mappa tag -> articolo sta in content/tag-rimandati.json, con l'articolo gia' scelto nella
// lingua del tag; la legge public/pagina-persa.php sul server, quindi qui si copia in out/tag-rimandati.json, solo con
// le voci valide in questa build: il tag non ha una pagina e l'articolo c'e'. Non e' un'unione di tag: sono indirizzi
// gia' morti, una pagina tag che torna nella build vince sulla mappa.
function mappaTag() {
  let mappa
  try { mappa = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'tag-rimandati.json'), 'utf8')).tag } catch { return 0 }
  if (!mappa || typeof mappa !== 'object') return 0
  let tutti = null
  try { tutti = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', '_deploy-manifest.next.json'), 'utf8')).file || null } catch {}
  const esiste = rel => tutti ? Object.hasOwn(tutti, rel) : fs.existsSync(path.join(ROOT, 'out', rel))
  const ok = s => typeof s === 'string' && /^[a-z0-9-]{1,200}$/.test(s)
  const valide = {}
  for (const [t, a] of Object.entries(mappa)) if (ok(t) && ok(a) && !esiste(`tags/${t}.html`) && esiste(`news/${a}.html`)) valide[t] = a
  fs.writeFileSync(path.join(ROOT, 'out', 'tag-rimandati.json'), JSON.stringify(valide))
  return Object.keys(valide).length
}

async function main() {
  if (!fs.existsSync(HT)) { console.log('[redirect] out/.htaccess assente, salto'); return }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  let righe = []
  if (url && key) {
    try {
      const r = await fetch(`${url}/rest/v1/web_redirect?attivo=eq.true&select=da,a&order=created_at.asc`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      })
      if (r.ok) {
        const dati = await r.json()
        // pagina interna presente nel sito appena costruito. solo-cambiati.mjs lascia in out/
        // solo i file cambiati: l'elenco COMPLETO sta nel manifest nuovo, se c'e'.
        let tutti = null
        try { tutti = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', '_deploy-manifest.next.json'), 'utf8')).file || null } catch {}
        const esiste = p => {
          if (p === '/') return true
          const rel = decodeURIComponent(p).replace(/^\/+/, '') + '.html'
          return tutti ? Object.prototype.hasOwnProperty.call(tutti, rel) : fs.existsSync(path.join(ROOT, 'out', rel))
        }
        for (const x of dati) {
          const da = percorso(x.da)
          const dest = percorso(x.a)
          const interna = !/^https?:\/\//i.test(dest)
          // Mai rimandare via una pagina che esiste, ne' verso una pagina interna che non
          // esiste: il 10.10.2026 una riga sbagliata mandava un articolo vivo su un 404.
          if (!/^https?:\/\//i.test(da) && esiste(da)) { console.log(`[redirect] saltato ${da}: la pagina esiste`); continue }
          if (interna && !esiste(dest)) { console.log(`[redirect] saltato ${da}: destinazione ${dest} inesistente`); continue }
          righe.push(`RewriteRule ^${patternDa(x.da)}/?$ ${dest} [L,R=301,NE]`)
        }
      } else if (r.status !== 404 && !/relation .*web_redirect/i.test(await r.text().catch(() => ''))) {
        console.log('[redirect] tabella non leggibile (HTTP', r.status + '), nessuna regola')
      }
    } catch (e) { console.log('[redirect] fetch fallito, nessuna regola:', e?.message) }
  } else {
    console.log('[redirect] credenziali Supabase assenti, nessuna regola')
  }

  let ht = fs.readFileSync(HT, 'utf8')
  const tag = regoleTag(ht)
  const foto = await regoleFoto()
  const eventi = await regoleEventi()
  const tagRimandati = mappaTag()
  const blocco = [START, `# ${righe.length} redirect attivi, generati il ${new Date().toISOString()}`, ...righe,
    `# Tag gemelli uniti (content/tag-alias.json, tabella web_tag_alias): ${tag.length} regole`, ...tag,
    `# Gallerie /foto/<slug> tolte dalla build, verso l'articolo: ${foto.length} regole`, ...foto,
    `# Schede evento che hanno cambiato indirizzo e redirect manuali: ${eventi.length} regole`, ...eventi, END].join('\n')
  const re = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  // con una funzione: il blocco contiene «$1» delle RewriteRule, che come stringa di sostituzione verrebbe interpretato
  if (re.test(ht)) ht = ht.replace(re, () => blocco)
  else ht = ht.replace(/(# 2\)[\s\S]*?\[L,R=301\]\n)/, (_, g1) => `${g1}\n${blocco}\n`) // fallback: dopo la regola #2
  fs.writeFileSync(HT, ht)
  console.log(`[redirect] scritte ${righe.length} regole articoli + ${tag.length} regole tag + ${foto.length} gallerie in out/.htaccess`)
  console.log(`[redirect] ${eventi.length} regole schede evento e manuali, ${tagRimandati} tag Webflow tolti verso il loro articolo (out/tag-rimandati.json)`)
}

main().catch(e => { console.error('[redirect] errore:', e); process.exit(0) }) // non bloccare il deploy
