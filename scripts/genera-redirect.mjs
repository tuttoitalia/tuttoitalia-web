// Scrive le regole di redirect 301 nell'.htaccess del sito, leggendole dalla tabella
// web_redirect (gestite da /admin/sito/redirect nel gestionale). Gira nel rebuild DOPO
// `next build`, agendo su out/.htaccess (copiato da public/.htaccess). Idempotente:
// sostituisce solo il blocco fra i marker.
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
  if (!online?.file) { console.log('[redirect] manifest online assente: nessuna regola per le gallerie tolte'); return [] }
  const candidati = new Set([...Object.keys(online.file), ...(Array.isArray(online.fotoRimandate) ? online.fotoRimandate : [])])
  const rimandate = []
  const righe = []
  for (const p of [...candidati].sort()) {
    const m = FOTO.exec(p)
    if (!m || Object.hasOwn(nuovo.file, p)) continue
    if (!/^[a-z0-9-]+$/i.test(m[2]) || !Object.hasOwn(nuovo.file, `news/${m[2]}.html`)) continue
    rimandate.push(p)
    righe.push(`RewriteRule ^${m[1] || ''}foto/${m[2]}/?$ /news/${m[2]} [L,R=301]`)
  }
  nuovo.fotoRimandate = rimandate
  fs.writeFileSync(man, JSON.stringify(nuovo))
  return righe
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
  const blocco = [START, `# ${righe.length} redirect attivi, generati il ${new Date().toISOString()}`, ...righe,
    `# Tag gemelli uniti (content/tag-alias.json, tabella web_tag_alias): ${tag.length} regole`, ...tag,
    `# Gallerie /foto/<slug> tolte dalla build, verso l'articolo: ${foto.length} regole`, ...foto, END].join('\n')
  const re = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (re.test(ht)) ht = ht.replace(re, blocco)
  else ht = ht.replace(/(# 2\)[\s\S]*?\[L,R=301\]\n)/, `$1\n${blocco}\n`) // fallback: dopo la regola #2
  fs.writeFileSync(HT, ht)
  console.log(`[redirect] scritte ${righe.length} regole articoli + ${tag.length} regole tag + ${foto.length} gallerie in out/.htaccess`)
}

main().catch(e => { console.error('[redirect] errore:', e); process.exit(0) }) // non bloccare il deploy
