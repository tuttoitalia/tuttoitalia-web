#!/usr/bin/env node
/**
 * Prepara in anticipo le foto ridotte (img.php) delle pagine piu' viste: home nelle 4
 * lingue, ultime notizie, rubriche, eventi e gli articoli piu' recenti. Cosi' anche il
 * primo visitatore riceve la foto gia' pronta dalla cache invece di aspettarne la creazione.
 *   node scripts/scalda-foto.mjs [numero articoli recenti, default 150]
 */
const B = 'https://www.tuttoitalia.ch'
const N = Number(process.argv[2] || 150)
const pagine = ['/', '/de', '/fr', '/en', '/ultime-news', '/eventi']
const sm = await fetch(`${B}/sitemap.xml`).then(r => r.text())
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
// Solo la prima pagina di ogni rubrica: le pagine dell'archivio (/rubrica/<slug>/pagina/<n>) hanno
// 60 miniature l'una e poche visite: con una richiesta ogni 700 ms allungherebbero di molto il giro.
for (const u of locs.filter(u => u.includes('/rubrica/') && !u.includes('/pagina/'))) pagine.push(u.replace(B, ''))
const news = [...sm.matchAll(/<url><loc>([^<]*\/news\/[^<]+)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?/g)]
  .map(m => ({ u: m[1], d: m[2] || '' })).sort((a, b) => b.d.localeCompare(a.d)).slice(0, N)
for (const x of news) pagine.push(x.u.replace(B, ''))

const foto = new Set()
for (const p of pagine) {
  try {
    const html = await fetch(B + p).then(r => r.text())
    for (const m of html.matchAll(/https:\/\/www\.tuttoitalia\.ch\/img\.php\?u=[^"\s,]+/g)) foto.add(m[0].replace(/&amp;/g, '&'))
  } catch { /* pagina saltata */ }
}
console.log(`pagine ${pagine.length}, foto da preparare ${foto.size}`)
const lista = [...foto]
let fatte = 0, errori = 0
async function lavora() {
  while (lista.length) {
    const u = lista.shift()
    try { const r = await fetch(u); await r.arrayBuffer(); if (r.ok) fatte++; else { errori++; if (r.status === 429) { console.log('429: Hostpoint frena, mi fermo'); return } } } catch { errori++ }
    await new Promise(ok => setTimeout(ok, 700))
    if ((fatte + errori) % 200 === 0) console.log(`  ${fatte + errori}/${foto.size}`)
  }
}
// UNA richiesta alla volta con pausa: Hostpoint blocca l'IP (429 su tutti i siti) se si
// esagera. Successo il 01.10.2026 con 6 richieste parallele.
await lavora()
console.log(`pronte ${fatte}, errori ${errori}`)
