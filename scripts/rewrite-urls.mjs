#!/usr/bin/env node
/**
 * Fase C del rehost: applica scripts/media-map.json (Webflow-URL -> media.tuttoitalia.ch)
 * riscrivendo gli URL delle immagini. NON scarica nulla: usa solo la mappa già costruita.
 *
 *   node scripts/rewrite-urls.mjs --content   # riscrive content/articoli.json (snapshot sito)
 *   node scripts/rewrite-urls.mjs --db        # riscrive web_articoli su Supabase
 *   node scripts/rewrite-urls.mjs --content --db
 *   (aggiungi --dry per vedere i conteggi senza scrivere)
 *
 * Lanciare SOLO dopo che le immagini sono caricate e media.tuttoitalia.ch serve (200).
 */
import fs from 'node:fs'

const DRY = process.argv.includes('--dry')
const DO_CONTENT = process.argv.includes('--content')
const DO_DB = process.argv.includes('--db')
if (!DO_CONTENT && !DO_DB) { console.error('Specifica --content e/o --db'); process.exit(1) }

const map = JSON.parse(fs.readFileSync('scripts/media-map.json', 'utf8'))
const keys = Object.keys(map)
console.log(`Mappa: ${keys.length} URL Webflow -> media.tuttoitalia.ch`)

// ── A. snapshot statico del sito ──────────────────────────────────────────────
if (DO_CONTENT) {
  const path = 'content/articoli.json'
  let text = fs.readFileSync(path, 'utf8')
  // Passata SINGOLA: sostituisce ogni URL immagine Webflow con la voce di mappa (se c'è).
  const RE = /https?:\/\/(?:cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com|[a-z0-9-]+\.website-files\.com)\/[^\s"'()<>\\]+?\.(?:jpe?g|png|gif|webp|avif|svg)/gi
  let n = 0
  text = text.replace(RE, (m) => { const v = map[m]; if (v) { n++; return v } return m })
  console.log(`[content] occorrenze sostituite: ${n}`)
  const restanti = (text.match(/cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com/g) || []).length
  console.log(`[content] riferimenti Webflow ancora presenti: ${restanti}`)
  if (!DRY) { fs.writeFileSync(path, text); console.log(`[content] scritto ${path}`) }
}

// ── B. DB web_articoli (Supabase) ─────────────────────────────────────────────
if (DO_DB) {
  const env = {}
  try { for (const l of fs.readFileSync('D:/Claude Code/tuttoitalia-platform/.env.local', 'utf8').split('\n')) { const m = l.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') } } catch {}
  const URL = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}` }
  const isWf = u => typeof u === 'string' && /website-files\.com|uploads-ssl\.webflow\.com/i.test(u)
  const rep = u => (typeof u === 'string' && map[u]) ? map[u] : u

  let arts = [], off = 0
  for (;;) {
    const r = await fetch(`${URL}/rest/v1/web_articoli?select=id,foto_piccola,foto_grande,foto_cinema,foto_gallery,articolo&order=id&limit=1000&offset=${off}`, { headers: H })
    const page = await r.json(); arts.push(...page); if (page.length < 1000) break; off += 1000
  }
  console.log(`[db] articoli: ${arts.length}`)
  let patched = 0, campi = 0
  for (const a of arts) {
    const patch = {}
    for (const c of ['foto_piccola', 'foto_grande', 'foto_cinema']) if (isWf(a[c]) && map[a[c]]) { patch[c] = map[a[c]]; campi++ }
    if (Array.isArray(a.foto_gallery) && a.foto_gallery.some(isWf)) {
      const nuova = a.foto_gallery.map(rep)
      if (JSON.stringify(nuova) !== JSON.stringify(a.foto_gallery)) { patch.foto_gallery = nuova; campi++ }
    }
    if (typeof a.articolo === 'string' && isWf(a.articolo)) {
      let body = a.articolo; for (const [o, v] of Object.entries(map)) if (body.includes(o)) body = body.split(o).join(v)
      if (body !== a.articolo) { patch.articolo = body; campi++ }
    }
    if (Object.keys(patch).length) {
      patched++
      if (!DRY) {
        const r = await fetch(`${URL}/rest/v1/web_articoli?id=eq.${encodeURIComponent(a.id)}`, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(patch) })
        if (!r.ok) console.warn(`  ✗ ${a.id}: ${r.status}`)
      }
    }
  }
  console.log(`[db] articoli da aggiornare: ${patched} (campi toccati: ${campi})${DRY ? ' [dry]' : ' — scritti'}`)
}
console.log('Fatto.')
