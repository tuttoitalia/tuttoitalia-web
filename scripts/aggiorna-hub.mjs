// Aggiorna il registro delle pagine hub del sottosito eventi.
//
// Il calendario contiene solo eventi futuri, quindi l'insieme delle citta'/
// categorie/paesi "abbastanza pieni" cambia nel tempo. Questo file tiene
// memoria degli hub gia' pubblicati, cosi' una pagina che Google ha indicizzato
// non diventa un 404 quando l'ultimo evento di quella citta' e' passato:
// resta online, in noindex, e rimanda al calendario.
//
// Il registro CRESCE e basta: si toglie una voce solo a mano, di proposito.
// Va lanciato in locale e committato (la CI non fa push).
//
// Uso:  node scripts/aggiorna-hub.mjs      (dopo `node scripts/export-eventi.mjs`)
import fs from 'fs'
import path from 'path'

const ROOT = process.cwd()
const EVENTI = path.join(ROOT, 'content', 'eventi.json')
const REGISTRO = path.join(ROOT, 'content', 'hub-eventi.json')

const SOGLIA = 3
const CITTA_ESCLUSE = new Set(['svizzera', 'italia', 'online', 'varie'])
const CATEGORIE_ESCLUSE = new Set(['altro'])

const slugify = (s) => (s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[‘’'`´]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/-{2,}/g, '-')

const CAMPO = { citta: 'city', categoria: 'category', paese: 'country' }

if (!fs.existsSync(EVENTI)) {
  console.error('[aggiorna-hub] manca content/eventi.json — lancia prima scripts/export-eventi.mjs')
  process.exit(1)
}
const eventi = JSON.parse(fs.readFileSync(EVENTI, 'utf-8'))
const registro = fs.existsSync(REGISTRO) ? JSON.parse(fs.readFileSync(REGISTRO, 'utf-8')) : []

const chiavi = new Set(registro.map(h => `${h.tipo}/${h.slug}`))
const nuovi = []

for (const tipo of ['citta', 'categoria', 'paese']) {
  const conta = new Map()
  for (const e of eventi) {
    const v = e[CAMPO[tipo]]
    if (!v) continue
    const slug = slugify(v)
    if (!slug) continue
    if (tipo === 'citta' && CITTA_ESCLUSE.has(slug)) continue
    if (tipo === 'categoria' && CATEGORIE_ESCLUSE.has(slug)) continue
    const cur = conta.get(slug)
    if (cur) cur.n++
    else conta.set(slug, { nome: v, n: 1 })
  }
  for (const [slug, { nome, n }] of conta) {
    if (n < SOGLIA) continue
    const k = `${tipo}/${slug}`
    if (chiavi.has(k)) continue
    chiavi.add(k)
    const hub = { tipo, slug, nome }
    registro.push(hub)
    nuovi.push({ ...hub, n })
  }
}

registro.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.slug.localeCompare(b.slug))
fs.writeFileSync(REGISTRO, JSON.stringify(registro, null, 2) + '\n', 'utf-8')

console.log(`[aggiorna-hub] registro: ${registro.length} hub (${nuovi.length} nuovi)`)
for (const h of nuovi) console.log(`  + /eventi/${h.tipo}/${h.slug}/  "${h.nome}" (${h.n} eventi)`)
