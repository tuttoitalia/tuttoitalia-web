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
  const s = String(v || '').trim()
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
        for (const x of dati) {
          const dest = /^https?:\/\//i.test(x.a) ? x.a : percorso(x.a)
          righe.push(`RewriteRule ^${patternDa(x.da)}/?$ ${dest} [L,R=301,NE]`)
        }
      } else if (r.status !== 404 && !/relation .*web_redirect/i.test(await r.text().catch(() => ''))) {
        console.log('[redirect] tabella non leggibile (HTTP', r.status + '), nessuna regola')
      }
    } catch (e) { console.log('[redirect] fetch fallito, nessuna regola:', e?.message) }
  } else {
    console.log('[redirect] credenziali Supabase assenti, nessuna regola')
  }

  const blocco = [START, `# ${righe.length} redirect attivi, generati il ${new Date().toISOString()}`, ...righe, END].join('\n')
  let ht = fs.readFileSync(HT, 'utf8')
  const re = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (re.test(ht)) ht = ht.replace(re, blocco)
  else ht = ht.replace(/(# 2\)[\s\S]*?\[L,R=301\]\n)/, `$1\n${blocco}\n`) // fallback: dopo la regola #2
  fs.writeFileSync(HT, ht)
  console.log(`[redirect] scritte ${righe.length} regole in out/.htaccess`)
}

main().catch(e => { console.error('[redirect] errore:', e); process.exit(0) }) // non bloccare il deploy
