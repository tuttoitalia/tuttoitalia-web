// Scrive public/link-brevi.php, la mappa codice → pagina dei link brevi
// (tuttoitalia.ch/n/<codice> articoli, tuttoitalia.ch/e/<codice> eventi) che legge
// public/link-breve.php. E' un file PHP che restituisce un array: chiamato dal browser
// non mostra nulla, quindi l'elenco non e' scaricabile da fuori.
// Gira prima di `next build` (npm run build e pubblica-articolo.yml): public/ finisce in out/.
// Non blocca mai la build: se qualcosa va storto restano i link della build precedente.
import fs from 'fs'
import path from 'path'
import { codiceBreve } from '../lib/link-breve.mjs'

const ROOT = process.cwd()
const leggi = f => {
  const p = path.join(ROOT, 'content', f)
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : []
}
const php = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

try {
  const mappa = { n: new Map(), e: new Map(), a: new Map() }
  let doppi = 0
  const metti = (tipo, id, dove) => {
    if (!id || !dove) return
    const c = codiceBreve(id)
    const gia = mappa[tipo].get(c)
    if (gia && gia !== dove) { doppi++; console.warn(`[link-brevi] codice ${tipo}/${c} gia' usato da ${gia}, salto ${dove}`); return }
    mappa[tipo].set(c, dove)
  }
  // stesso filtro di tuttiArticoli() in lib/content.ts: solo gli articoli che hanno una pagina
  for (const a of leggi('articoli.json')) if (a.body && a.title && a.slug) metti('n', a.id, `/news/${a.slug}`)
  for (const e of [...leggi('eventi.json'), ...leggi('eventi-archivio.json')]) if (e.slug) metti('e', e.id, `/eventi/${e.slug}`)

  // nomi personalizzati e automatici scelti nel gestionale (content/link-brevi-personalizzati.json, scritto
  // da sync-impostazioni.mjs): /e/mr-rain porta alla pagina piu' nuova con quel nome (evento o articolo).
  // Mappa a parte ('a'), valida sia con /e/ sia con /n/: link-breve.php la guarda per prima e rimanda con
  // un 302, perche' il nome puo' passare a una pagina piu' nuova (un 301 resterebbe nella cache dei browser).
  const nomi = new Map()
  for (const p of leggi('link-brevi-personalizzati.json')) {
    const dove = p && mappa[p.tipo]?.get(codiceBreve(p.id))
    if (!dove || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.alias)) continue
    nomi.set(p.alias, dove)
  }
  const personali = nomi.size
  mappa.a = nomi

  const righe = t => [...mappa[t]].map(([c, d]) => `  ${php(c)} => ${php(d)},`).join('\n')
  const out = `<?php\n// Generato da scripts/link-brevi.mjs: non modificare a mano.\nreturn [\n'n' => [\n${righe('n')}\n],\n'e' => [\n${righe('e')}\n],\n'a' => [\n${righe('a')}\n],\n];\n`
  fs.writeFileSync(path.join(ROOT, 'public', 'link-brevi.php'), out)
  console.log(`[link-brevi] ${mappa.n.size} articoli, ${mappa.e.size} eventi, ${personali} nomi personalizzati${doppi ? `, ${doppi} codici doppi saltati` : ''}`)
} catch (err) {
  console.warn('[link-brevi] mappa non rigenerata:', err.message)
}
