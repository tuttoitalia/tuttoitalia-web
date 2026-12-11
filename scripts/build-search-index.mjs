// Genera public/search-index.json per la ricerca client-side.
// Oltre a titolo/categoria/data/lingua/immagine, include un TESTO CERCABILE (campo k)
// normalizzato (titolo + sottotitolo + tag + categoria + estratto del corpo, senza
// accenti): così la ricerca trova gli articoli per CONTENUTO e non solo per titolo
// (es. "caffè" trova l'intervista a Caffeonline, "salento" trova gli articoli sul Salento).
import fs from 'fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'path'
import { articoloScaduto } from '../lib/scadenze.mjs'

const root = path.join(process.cwd())
// Stesso conto di fotoCard() in lib/foto-card.ts, per la cornice 4:5 (questo script non legge il TypeScript)
const R45 = 0.8
function vert(f) { // = posizioneVerticale() di lib/foto-focus.ts
  if (!f || !f.w || !f.h) return null
  const ch = (f.w / R45) / f.h
  if (ch >= 0.999) return null
  if (f.ft != null && f.fb != null) {
    const aria = 0.12 * ch
    let y0 = Math.min((f.ft + f.fb) / 2 - ch / 2, f.ft - aria)
    if (f.fb - f.ft > ch - aria) y0 = f.ft - aria
    y0 = Math.max(0, Math.min(1 - ch, y0))
    return Math.round(y0 / (1 - ch) * 100)
  }
  return f.pa
}
function fotoCard45(a) {
  if (!a.image && !a.thumb) return { i: '' }
  // la copertina, come tutte le card delle notizie; la grande solo se la copertina manca (Cirano, 19.11.2026)
  const grande = !a.thumb
  const i = grande ? a.image : a.thumb
  const f = grande ? a.focus_image : a.focus_thumb
  const out = { i }
  if (f && f.w && f.h) out.fr = Math.round((f.w / f.h) * 100) / 100
  const k = a.card_focus
  if (k && grande) {
    if (!f || !f.w || !f.h) { out.p = `${k.x}% ${k.y}%`; return out }
    const fr = f.w / f.h
    const asse = (v, vis) => (vis >= 0.999 ? 50 : Math.round(Math.max(0, Math.min(1, (v / 100 - vis / 2) / (1 - vis))) * 100))
    out.p = `${asse(k.x, Math.min(1, R45 / fr))}% ${asse(k.y, Math.min(1, fr / R45))}%`
    return out
  }
  const y = grande && a.foto_pos_y != null ? a.foto_pos_y : vert(f)
  let x = null
  if (f && f.w && f.h && f.fl != null && f.fr != null) {
    const cw = (f.h * R45) / f.w
    if (cw < 0.999) x = Math.round((Math.max(0, Math.min(1 - cw, (f.fl + f.fr) / 2 - cw / 2)) / (1 - cw)) * 100)
  }
  if (x != null || y != null) out.p = `${x ?? 50}% ${y ?? 50}%`
  return out
}

const arts = senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(root, 'content', 'articoli.json'), 'utf-8')))

// stessa mappa slug categoria → lingua di lib/content.ts (la lingua dell'export è inaffidabile)
const CAT_LANG = {
  attualita: 'it', cinema: 'it', eventi: 'it', gastronomia: 'it', imprese: 'it',
  motori: 'it', musica: 'it', sport: 'it', turismo: 'it', 'wellness-e-salute': 'it',
  aktuell: 'de', kino: 'de', veranstaltungen: 'de', 'gastronomie-german': 'de', unternehmen: 'de',
  motoren: 'de', musik: 'de', 'sport-german': 'de', tourismus: 'de', 'wellness-deutsch': 'de',
  'actualite-french': 'fr', 'cinema-french': 'fr', evenements: 'fr', 'gastronomie-french': 'fr', entreprises: 'fr',
  moteurs: 'fr', musique: 'fr', 'sport-french': 'fr', tourisme: 'fr', 'wellness-fr': 'fr',
  actuality: 'en', 'cinema-english': 'en', events: 'en', gastronomy: 'en', business: 'en',
  'car-motorcycle': 'en', music: 'en', 'sports-english': 'en', tourism: 'en', 'wellness-english': 'en',
  politica: 'it', politik: 'de', politique: 'fr', politics: 'en',
  'lettere-dei-lettori': 'it', leserbriefe: 'de', 'courrier-des-lecteurs': 'fr', 'readers-letters': 'en',
}

// Quanti caratteri di corpo indicizzare: l'introduzione copre di norma le parole
// chiave dell'articolo, e tiene l'indice di dimensioni ragionevoli.
const CORPO_MAX = 1500

// Testo normalizzato per la ricerca: niente HTML, minuscolo, SENZA accenti
// ("caffè" → "caffe"), solo lettere/numeri separati da spazi.
function testo(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const index = arts
  .filter(a => a.title && a.body)
  .map(a => {
    const tagTxt = Array.isArray(a.tags) ? a.tags.map(t => (t && t.name) || t || '').join(' ') : ''
    const corpo = testo(a.body).slice(0, CORPO_MAX)
    const k = (testo([a.title, a.subtitle, tagTxt, a.category_name].join(' ')) + ' ' + corpo).trim()
    return {
      s: a.slug,
      t: a.title,
      c: a.category_name ? a.category_name.replace(/\s*\(.*\)$/, '') : '',
      r: a.category_slug || '', // rubrica: l'etichetta di Continua con la lettura porta li'
      d: a.date || '',
      l: (a.category_slug && CAT_LANG[a.category_slug]) || a.lang,
      // Card di «Continua con la lettura»: la copertina come tutte le card (Cirano, 19.11.2026;
      // dal 20.10 al 18.11 era la foto grande). Stessa scelta di lib/foto-card.ts.
      ...fotoCard45(a),
      k,
    }
  })

fs.writeFileSync(path.join(root, 'public', 'search-index.json'), JSON.stringify(index))
console.log(`search-index.json: ${index.length} voci (con testo cercabile nel corpo)`)

// Elenco leggero per "Continua con la lettura" sotto gli articoli: una per lingua, senza il
// testo del corpo (il campo k pesa quasi tutto l'indice: 1,4 MB scaricati da OGNI articolo
// rallentavano molto i telefoni). Le 400 piu' recenti bastano: si mostrano 24 alla volta.
// Ritaglio scelto a mano per «Continua con la lettura» (foto_meta.posti.continua -> foto_posti.continua,
// riquadro 4:3 nel gestionale PostiFoto.tsx): vince sul taglio automatico, così la foto non taglia le facce.
// Col punto manuale si usa la stessa foto dell'anteprima del gestionale (dal 19.11.2026 la copertina,
// o la foto delle card), così il ritaglio scelto combacia con quello che esce sul sito.
// z: ingrandimento scelto con + e − (foto_meta.zoom_posti.continua, 0,8-3, 05.11.2026)
// foto scelta a mano per questo posto (foto_posto.continua, 06.11.2026): vince sulla foto grande
const continuaMan = new Map(arts.filter(a => a.slug && (a.foto_posti?.continua || a.zoom_posti?.continua || a.foto_posto?.continua)).map(a => [a.slug, { p: a.foto_posti?.continua || null, z: a.zoom_posti?.continua || null, s: (a.zoom_posti?.continua < 1 && a.zoom_posti?.continua_s >= 1) ? a.zoom_posti.continua_s : null, i: a.foto_posto?.continua || a.foto_posto?.card || a.thumb || a.image || null }]))
// Niente notizie scadute in Continua con la lettura («Rilevante fino al» passato o appuntamento
// gia' passato, stessa regola della prima pagina): restano nella rubrica e alla loro pagina (06.11.2026)
const scaduti = new Set(arts.filter(a => a.slug && articoloScaduto({ title: a.title || '', subtitle: a.subtitle, body: a.body, date: a.date || '', category_slug: a.category_slug, rilevante_fino: a.rilevante_fino })).map(a => a.slug))
console.log(`continua: ${scaduti.size} notizie scadute escluse`)
for (const l of ['it', 'de', 'fr', 'en']) {
  const lista = index.filter(v => v.l === l && !scaduti.has(v.s)).sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 400)
    .map(({ k, ...v }) => { const c = continuaMan.get(v.s); return c ? { ...v, ...(c.p ? { p: c.p } : {}), ...(c.z ? { z: c.z } : {}), ...(c.s ? { sc: c.s } : {}), ...(c.i ? { i: c.i, fr: undefined } : {}) } : v })
  fs.writeFileSync(path.join(root, 'public', `continua-${l}.json`), JSON.stringify(lista))
}
console.log('continua-<lingua>.json: elenco leggero per Continua con la lettura')

// Pagina 404 (22.10.2026): elenco leggerissimo di TUTTI gli articoli, tutte le lingue, per «Forse
// cercavi» (le parole dell'indirizzo sbagliato confrontate con slug e titoli) e le ultime notizie.
// Si scarica solo su una pagina inesistente.
fs.writeFileSync(path.join(root, 'public', 'indice-404.json'), JSON.stringify(
  index.map(v => ({ s: v.s, t: v.t, c: v.c, d: (v.d || '').slice(0, 10), l: v.l, i: v.i || '' }))
    .sort((a, b) => (b.d || '').localeCompare(a.d || ''))))
console.log('indice-404.json: elenco per la pagina 404')

// Articoli nella ricerca della pagina Foto (Cirano, 22.10.2026: cercando "Nek" devono uscire le
// gallerie e anche gli articoli, distinti). Uno per lingua, si scarica solo quando si cerca:
// titolo, sottotitolo, tag e rubrica (niente corpo, per tenerlo leggero), foto e numero di foto.
{
  const perSlug = new Map(arts.map(a => [a.slug, a]))
  for (const l of ['it', 'de', 'fr', 'en']) {
    const lista = index.filter(v => v.l === l).sort((a, b) => (b.d || '').localeCompare(a.d || '')).map(v => {
      const a = perSlug.get(v.s) || {}
      const tagTxt = Array.isArray(a.tags) ? a.tags.map(t => (t && t.name) || t || '').join(' ') : ''
      // galleria nascosta nel gestionale (foto_meta.galleria_nascosta): l'articolo resta, senza il numero di foto
      const g = a.galleria_nascosta ? 0 : (a.gallery || []).filter(u => typeof u === 'string' && u).length
      return { s: v.s, t: v.t, c: v.c, d: (v.d || '').slice(0, 10), i: v.i || '', ...(g >= 2 ? { g } : {}), k: testo([a.title, a.subtitle, tagTxt, a.category_name].join(' ')) }
    })
    fs.writeFileSync(path.join(root, 'public', `foto-articoli-${l}.json`), JSON.stringify(lista))
  }
  console.log('foto-articoli-<lingua>.json: articoli per la ricerca della pagina Foto')
}

// Eventi nella ricerca del sito (Cirano, 21.10.2026: cercando "uccio" deve uscire anche la scheda
// /eventi/<slug>, non solo gli articoli). File a parte, cosi' l'indice notizie resta com'e' per
// Continua con la lettura e per il calendario eventi. Stesse regole delle pagine: in italiano
// futuri + archivio, nelle altre lingue solo le schede tradotte (non le "brevi" d'archivio).
{
  const { improntaEvento } = await import('../lib/eventi-impronta.mjs')
  const leggiJ = f => { try { return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf-8'))) } catch { return [] } }
  const futuri = leggiJ('eventi.json')
  const archivio = leggiJ('eventi-archivio.json')
  let trad = {}
  try { trad = JSON.parse(fs.readFileSync(path.join(root, 'content', 'eventi-traduzioni.json'), 'utf-8')) } catch { /* niente */ }
  const PREF = { it: '', de: '/de', fr: '/fr', en: '/en' }
  const visti = new Set()
  const eventi = []
  for (const e of [...futuri, ...archivio]) {
    if (!e || !e.slug || !e.title || visti.has(e.slug)) continue
    visti.add(e.slug)
    for (const l of ['it', 'de', 'fr', 'en']) {
      if (l !== 'it' && e.breve) continue
      const t = trad[e.id]
      const tl = l !== 'it' && t && t.h === improntaEvento(e) ? t[l] : null
      const desc = (tl && tl.description) || e.description || ''
      eventi.push({
        s: e.slug,
        u: `${PREF[l]}/eventi/${e.slug}`,
        t: e.title,
        d: e.date || '',
        f: ((e.endISO || '').slice(0, 10) || e.date || ''), // ultimo giorno: serve a dire "in programma"
        cy: e.city || '',
        // paese (nome italiano): bandiera e filtro per paese nella pagina Ricerca (28.10.2026)
        ...(e.country ? { p: e.country } : {}),
        // locale e biglietti per la card "In programma" della pagina Ricerca
        v: e.venue || '',
        ...(e.ticketUrl ? { tk: e.ticketUrl } : {}),
        ...(e.soldOut ? { so: 1 } : {}),
        l,
        i: e.image || e.locandina || '',
        k: (testo([e.title, e.city, e.venue, e.category].join(' ')) + ' ' + testo(desc).slice(0, CORPO_MAX)).trim(),
      })
    }
  }
  fs.writeFileSync(path.join(root, 'public', 'search-eventi.json'), JSON.stringify(eventi))
  console.log(`search-eventi.json: ${eventi.length} voci (eventi in programma e archivio, 4 lingue)`)
}
