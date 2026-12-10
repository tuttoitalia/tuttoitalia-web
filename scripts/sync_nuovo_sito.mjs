#!/usr/bin/env node
/**
 * Pipeline "gestionale -> nuovo sito".
 * Prende dal gestionale (Supabase, tabella web_articoli) gli articoli marcati
 * "Nuovo sito" (pubblica_nuovo_sito = true) e pubblicati, li converte nel formato
 * del sito statico e li fonde in content/articoli.json (upsert per slug) +
 * content/categorie.json. Dopo, si ricostruisce e si carica come al solito
 * (build + deploy). Idempotente: rilanciarlo riallinea senza doppioni.
 *
 *   node scripts/sync_nuovo_sito.mjs [--dry] [--completo]
 *
 * Download incrementale: conserva in .cache-sync/ le righe dell'ultimo giro (nella GitHub
 * Action le passa da un rebuild all'altro actions/cache) e al giro dopo scarica per intero
 * solo gli articoli nuovi o cambiati. --completo (o SYNC_COMPLETO=1) riscarica tutto.
 *
 * Credenziali: legge NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY da
 * env, oppure (default) dal .env.local del gestionale accanto a questo repo
 * (../tuttoitalia-platform/.env.local). Sovrascrivibile con PLATFORM_ENV=<path>.
 */
import fs from 'node:fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const DRY = process.argv.includes('--dry')

function loadCreds() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL
  let key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    const p = process.env.PLATFORM_ENV || path.resolve(ROOT, '..', 'tuttoitalia-platform', '.env.local')
    if (fs.existsSync(p)) {
      for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
        const i = line.indexOf('='); if (i < 0) continue
        const k = line.slice(0, i).trim(); const v = line.slice(i + 1).trim().replace(/^"|"$/g, '')
        if (k === 'NEXT_PUBLIC_SUPABASE_URL' && !url) url = v
        if (k === 'SUPABASE_SERVICE_ROLE_KEY' && !key) key = v
      }
    }
  }
  if (!url || !key) { console.error('Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (env o platform .env.local).'); process.exit(1) }
  return { url: url.replace(/\/$/, ''), key }
}

const slugify = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
function embedUrl(u) {
  if (!u) return null
  const y = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/)
  if (y) return `https://www.youtube.com/embed/${y[1]}`
  const v = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (v) return `https://player.vimeo.com/video/${v[1]}`
  // Facebook (28.10.2026): lettore ufficiale di Facebook con l'indirizzo del video
  if (/^https?:\/\/(?:(?:www|m|web)\.)?(?:facebook\.com|fb\.watch)\//i.test(u) && !/\/plugins\/video\.php/i.test(u)) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false&width=1280`
  }
  return u
}
// web_articoli (gestionale) -> Articolo (content/articoli.json). Stesso ordine di
// chiavi del file esistente, così le voci invariate restano byte-identiche.
// Parte della foto scelta a mano nel gestionale ({ pos_x, pos_y } 0-100) -> object-position CSS.
// Nessuno dei due = null (foto centrata, come prima).
function posFoto(m) {
  const n = v => v !== null && v !== undefined && Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Number(v))) : null
  const x = n(m?.pos_x), y = n(m?.pos_y)
  return x == null && y == null ? null : `${x ?? 50}% ${y ?? 50}%`
}

function cardFocus(m) {
  const n = v => v !== null && v !== undefined && Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Number(v))) : null
  const x = n(m?.fx), y = n(m?.fy)
  return x == null || y == null ? null : { x, y }
}

function convert(r) {
  return {
    id: r.id,
    slug: r.slug,
    lang: r.lang,
    title: r.titolo || '',
    subtitle: r.sottotitolo || null,
    body: posterNelTesto(r.articolo || null, r.video_link, r.foto_meta?.video_poster),
    date: r.data || null,
    category_slug: r.categoria_slug || null,
    category_name: r.categoria_nome || null,
    author: r.autore || null,
    thumb: r.foto_piccola || null,
    image: r.foto_grande || null,
    // Altezza della hero scelta nel gestionale (foto_meta.grande): numero = px su schermo
    // largo, 'auto' = segue la foto; pos_y = parte della foto da tenere se tagliata (0-100).
    foto_altezza: (() => { const v = r.foto_meta?.grande?.altezza; return v === 'auto' ? 'auto' : (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null) })(),
    // crop della hero scelto a mano nel gestionale (vince sempre sul punto focale automatico)
    foto_pos_y: Number.isFinite(Number(r.foto_meta?.grande?.pos_y)) ? Number(r.foto_meta.grande.pos_y) : null,
    // foto grande ingrandita con + e − nel gestionale (03.11.2026): zoom 1-3 e punto orizzontale
    // dal 18.11.2026 anche rimpicciolita (zoom 0.5-1, attorno la stessa foto sfocata) e spostata di lato senza zoom
    ...(() => {
      const g = r.foto_meta?.grande || {}
      const z = Number(g.zoom), x = Number(g.pos_x)
      const conZoom = Number.isFinite(z) && z > 0 && z !== 1
      const conX = g.pos_x != null && Number.isFinite(x) && x !== 50
      if (!conZoom && !conX) return {}
      return { ...(conZoom ? { foto_zoom: Math.max(0.5, Math.min(3, z)) } : {}), foto_pos_x: g.pos_x != null && Number.isFinite(x) ? x : 50 }
    })(),
    // Copertina come articolo principale in prima pagina (foto_meta.piccola): formato
    // 'quadrata' (default) | 'verticale' (4:5) | 'intera' (senza tagli) + parte da tenere.
    thumb_formato: ['quadrata', 'verticale', 'orizzontale', 'intera'].includes(r.foto_meta?.piccola?.formato) ? r.foto_meta.piccola.formato : null,
    thumb_pos_x: Number.isFinite(Number(r.foto_meta?.piccola?.pos_x)) && r.foto_meta?.piccola?.pos_x !== null ? Number(r.foto_meta.piccola.pos_x) : null,
    thumb_pos_y: Number.isFinite(Number(r.foto_meta?.piccola?.pos_y)) && r.foto_meta?.piccola?.pos_y !== null ? Number(r.foto_meta.piccola.pos_y) : null,
    focus_image: (r.foto_grande && FOCUS[r.foto_grande]) || null,
    focus_thumb: (r.foto_piccola && FOCUS[r.foto_piccola]) || null,
    video: r.video_link ? embedUrl(r.video_link) : null,
    // scelto nel gestionale (Articoli > Video della settimana) per la sezione della home
    video_settimana: VIDEO_SETTIMANA.has(r.id),
    video_tipo: VIDEO_TIPO.get(r.id) || null,
    // La galleria si mostra quando ci sono foto in foto_gallery, come su Webflow:
    // il flag booleano `fotogallery` è solo un toggle e spesso non è impostato, quindi
    // NON deve far sparire le foto (prima gate-ava e 24 gallerie su 28 non uscivano).
    gallery: Array.isArray(r.foto_gallery) ? r.foto_gallery.filter(u => typeof u === 'string' && u) : [],
    // come mostrare la galleria (editor: «Come mostrare le foto», 28.10.2026): chiave solo se scelta
    ...(['griglia', 'mosaico', 'carosello'].includes(r.foto_meta?.galleria_vista) ? { galleria_vista: r.foto_meta.galleria_vista } : {}),
    ...(r.foto_meta?.galleria_sempre === true ? { galleria_sempre: true } : {}),
    // «Non far comparire le foto nella galleria» (03.11.2026): fuori da /foto, /foto/<slug> e fotografi
    ...(r.foto_meta?.galleria_nascosta === true ? { galleria_nascosta: true } : {}),
    // box «Avvisami su articoli simili»: 'si' / 'no' scelto nell'editor, assente = regola della Regia (03.11.2026)
    ...(r.foto_meta?.avvisa === 'si' || r.foto_meta?.avvisa === 'no' ? { avvisa: r.foto_meta.avvisa } : {}),
    // fotografi della galleria (gestionale, lib/fotografi.ts): chiave solo se ci sono
    ...(Array.isArray(r.foto_meta?.fotografi) && r.foto_meta.fotografi.length ? { fotografi: r.foto_meta.fotografi.filter(x => typeof x === 'string' && x) } : {}),
    featured: !!r.prima_pagina,
    featured_mobile: !!r.prima_pagina_mobile,
    evidenza_pos: Number.isFinite(Number(r.evidenza_pos)) && Number(r.evidenza_pos) > 0 ? Number(r.evidenza_pos) : null,
    home_pos: Number.isFinite(Number(r.home_pos)) && Number(r.home_pos) > 0 ? Number(r.home_pos) : null,
    // piu' posti insieme in prima pagina (editor, 09.11.2026): foto_meta.posti_home = { ev: [1..3], home: [2..30] }
    ...(() => {
      const ph = r.foto_meta?.posti_home
      if (!ph) return {}
      const l = (x, a, b) => Array.isArray(x) ? [...new Set(x.map(Number).filter(n => Number.isInteger(n) && n >= a && n <= b))].sort((p, q) => p - q) : []
      const ev = l(ph.ev, 1, 3), home = l(ph.home, 2, 30)
      return ev.length + home.length > 1 ? { posti_home: { ev, home } } : {}
    })(),
    // Regia del sito: scadenza della posizione in home e posto nella rubrica (chiavi solo se ci sono)
    ...(r.posizione_fino ? { posizione_fino: r.posizione_fino } : {}),
    ...(Number(r.rubrica_pos) >= 1 && Number(r.rubrica_pos) <= 10 ? { rubrica_posto: Number(r.rubrica_pos) } : {}),
    ...(r.rubrica_fino ? { rubrica_fino: r.rubrica_fino } : {}),
    // «Rilevante fino al» (foto_meta.rilevante_fino, YYYY-MM-DD): dopo quel giorno la notizia esce
    // dalla prima pagina e dalle fasce in evidenza, ma resta online (lib/scadenze.ts)
    ...(/^\d{4}-\d{2}-\d{2}$/.test(r.foto_meta?.rilevante_fino || '') ? { rilevante_fino: r.foto_meta.rilevante_fino } : {}),
    // Macrozona svizzera (edizione regionale): italiana | francese | tedesca | null (nazionale).
    regione: (typeof r.regione === 'string' && r.regione.trim()) ? r.regione.trim() : null,
    // Portata (edizione estero tuttoitalia.de): 'estero' | 'ch' | null (automatico).
    portata: (typeof r.portata === 'string' && r.portata.trim()) ? r.portata.trim() : null,
    cinema_cover: r.foto_cinema || null,
    tags: Array.isArray(r.tags) ? r.tags.map(n => ({ name: n, slug: slugify(n) })) : [],
    // Box evento/prodotto a sinistra (gestionale): chiave solo se c'e', cosi' gli articoli
    // senza box restano byte-identici nel file.
    ...(boxCta(r.box_cta) ? { box_cta: boxCta(r.box_cta) } : {}),
    // Data dell'ultima modifica vera (dateModified per Google): chiave solo se c'e'.
    ...(modificato(r) ? { modified: modificato(r) } : {}),
    // Articolo a pagamento: "In collaborazione con <cliente>" sopra il titolo. Chiave solo se c'e'.
    ...(typeof r.in_collaborazione_con === 'string' && r.in_collaborazione_con.trim() ? { collaborazione: r.in_collaborazione_con.trim().slice(0, 80) } : {}),
    // Titolo e descrizione SEO del gestionale: chiave solo se c'e', cosi' gli articoli
    // senza questi campi restano byte-identici nel file (niente diff/rebuild inutili).
    ...(r.seo_title ? { seo_title: r.seo_title } : {}),
    // Foto da usare per posto, scelta nel gestionale (foto_meta.<posto>.foto = 'grande'): la hero al
    // posto della copertina. Chiave solo se c'e' almeno una scelta (lib/foto-card.ts fotoPosto).
    // Foto scelta per ogni formato nel gestionale (Foto e video, 02.11.2026): 'grande' = la foto hero, un
    // indirizzo = qualsiasi foto dell'articolo (galleria, testo). Chiave solo se c'e' almeno una scelta.
    ...(() => {
      const s = {}, f = {}
      const scelte = [['apertura', r.foto_meta?.piccola?.foto], ['card', r.foto_meta?.card?.foto], ['rubrica', r.foto_meta?.rubrica?.foto], ['tag', r.foto_meta?.tag?.foto],
        ['mini', r.foto_meta?.card?.foto_mini], ['riga', r.foto_meta?.card?.foto_riga], ['correlati', r.foto_meta?.card?.foto_rel],
        // «Continua con la lettura»: foto scelta a mano (foto_meta.card.foto_continua, 06.11.2026)
        ['continua', r.foto_meta?.card?.foto_continua]]
      // Foto di un solo posto (foto_meta.foto_posti, 06.11.2026): vince sulle scelte di prima. Posto del
      // gestionale -> chiave del sito (lib/foto-card.ts sceltaPosto)
      const SITO_DI = { articolo_m: 'articolo_m', apertura: 'apertura', apertura_m: 'apertura_m', regione: 'regione', riga: 'riga', mini: 'mini', card: 'correlati', continua: 'continua', rubrica: 'rubrica', rubrica_ap: 'rubrica_ap', tag: 'tag', un16: 'un16', un1: 'un1', evidenza: 'evidenza', rubrica_ev: 'rubrica_ev' }
      for (const [k, v] of Object.entries(r.foto_meta?.foto_posti || {})) if (SITO_DI[k] && v) scelte.push([SITO_DI[k], v])
      for (const [k, v] of scelte) {
        const u = v === 'grande' ? r.foto_grande : (typeof v === 'string' && /^https:\/\//.test(v) ? v : null)
        if (!u) continue
        s[k] = u
        if (FOCUS[u] && u !== r.foto_grande && u !== r.foto_piccola) f[u] = FOCUS[u]
      }
      return Object.keys(s).length ? { foto_posto: s, ...(Object.keys(f).length ? { foto_posto_focus: f } : {}) } : {}
    })(),
    // Titolo breve per i posti stretti della prima pagina (foto_meta.titoli_brevi[lingua].t, scritto dal
    // gestionale al salvataggio, platform lib/titoli-brevi.ts). Vale solo se scritto dal titolo attuale.
    // Si mostra solo se acceso nella Regia (lib/impostazioni.ts titoloStretto).
    ...(() => { const v = r.foto_meta?.titoli_brevi?.[r.lang]; return v && typeof v.t === 'string' && v.t.trim() && String(v.da || '').trim() === String(r.titolo || '').trim() ? { titolo_breve: v.t.trim().slice(0, 60) } : {} })(),
    // «In breve» (chi, cosa, dove, quando) scritto dal gestionale, platform lib/in-breve.ts: vale solo se
    // scritto dal titolo e sottotitolo attuali (stessa impronta del gestionale). 28.10.2026
    ...(() => {
      const v = r.foto_meta?.in_breve?.[r.lang]
      const imp = `${String(r.titolo || '').trim()}|${String(r.sottotitolo || '').trim()}`.replace(/\s+/g, ' ').slice(0, 400)
      return v && typeof v.t === 'string' && v.t.trim() && v.da === imp ? { in_breve: v.t.trim().slice(0, 300) } : {}
    })(),
    ...(r.seo_description ? { seo_description: r.seo_description } : {}),
    // Parte della copertina da tenere nella pagina rubrica e nelle pagine tag (foto_meta.rubrica / .tag),
    // scelta nel gestionale. Chiave solo se c'e'.
    ...(posFoto(r.foto_meta?.rubrica) ? { rubrica_pos: posFoto(r.foto_meta?.rubrica) } : {}),
    ...(posFoto(r.foto_meta?.tag) ? { tag_pos: posFoto(r.foto_meta?.tag) } : {}),
    // Punto focale delle card della prima pagina (foto_meta.card { fx, fy } 0-100, scelto con un
    // clic nel gestionale sulla foto grande). Chiave solo se c'e'.
    ...(cardFocus(r.foto_meta?.card) ? { card_focus: cardFocus(r.foto_meta?.card) } : {}),
    // quanto alzare la foto nella card verticale (foto_meta.card.alza, 0-40 %): components/DallaTuaRegione.tsx
    ...(Number(r.foto_meta?.card?.alza) > 0 ? { card_alza: Math.min(40, Math.round(Number(r.foto_meta.card.alza))) } : {}),
    // foto della card grande di «Articoli correlati» alzata (+) o abbassata (-), -40..40 %: app/news/[slug]/page.tsx
    // fotogramma scelto nel gestionale per il nostro video (02.11.2026): poster nell'articolo e in «Video della settimana»
    // fotogramma spostato su o giu' nella card «Video della settimana» (foto_meta.video_pos_y, 06.11.2026)
    ...(Number.isFinite(Number(r.foto_meta?.video_pos_y)) && r.foto_meta?.video_pos_y !== null ? { video_pos_y: Math.max(0, Math.min(100, Math.round(Number(r.foto_meta.video_pos_y)))) } : {}),
    ...(typeof r.foto_meta?.video_poster === 'string' && /^https:\/\/media\.tuttoitalia\.ch\//.test(r.foto_meta.video_poster) ? { video_poster: r.foto_meta.video_poster } : {}),
    // dove esce il video nell'articolo, scelto nel gestionale (02.11.2026): lib/video-posto.ts
    ...(['alto', 'testo', 'apertura', 'nessuno'].includes(r.foto_meta?.video_dove) ? { video_dove: r.foto_meta.video_dove } : {}),
    // video di Facebook (03.11.2026): forma e riga sotto il video, components/VideoFacebook.tsx
    ...(['verticale', 'orizzontale', 'quadrato'].includes(r.foto_meta?.video_forma) ? { video_forma: r.foto_meta.video_forma } : {}),
    ...(typeof r.foto_meta?.video_credito === 'string' && r.foto_meta.video_credito.trim() ? { video_credito: r.foto_meta.video_credito.trim().slice(0, 120) } : {}),
    // posizione scelta a mano per miniatura (1:1) e riga notizie (4:3), 0-100 lungo il lato tagliato (02.11.2026)
    ...(Number.isFinite(Number(r.foto_meta?.card?.pos_mini)) && r.foto_meta?.card?.pos_mini != null ? { card_pos_mini: Math.max(0, Math.min(100, Math.round(Number(r.foto_meta.card.pos_mini)))) } : {}),
    ...(Number.isFinite(Number(r.foto_meta?.card?.pos_riga)) && r.foto_meta?.card?.pos_riga != null ? { card_pos_riga: Math.max(0, Math.min(100, Math.round(Number(r.foto_meta.card.pos_riga)))) } : {}),
    // punto scelto per ogni posto nella nuova finestra «Foto e video» (foto_meta.posti { <posto>: { x, y } } 0-100,
    // 02.11.2026): vince sul taglio automatico e sui punti scelti prima. Rubrica, tag e foto grande restano
    // in foto_meta.rubrica / .tag / .grande (rubrica_pos, tag_pos, foto_pos_y).
    ...(() => {
      const o = {}, n = v => Math.max(0, Math.min(100, Math.round(Number(v))))
      for (const [k, v] of Object.entries(r.foto_meta?.posti || {})) {
        // evidenza_<px>: «News in evidenza» con un punto per larghezza dello schermo (09.11.2026)
        if (!['articolo_m', 'apertura', 'apertura_m', 'regione', 'regione_m', 'riga', 'mini', 'card', 'continua', 'un16', 'un1', 'rubrica_ap', 'evidenza', 'evidenza_l', 'rubrica_ev', 'rubrica_ev_m'].includes(k) && !/^evidenza_\d{3,4}$/.test(k)) continue
        if (v && Number.isFinite(Number(v.x)) && Number.isFinite(Number(v.y)) && v.x !== null && v.y !== null) o[k] = `${n(v.x)}% ${n(v.y)}%`
      }
      return Object.keys(o).length ? { foto_posti: o } : {}
    })(),
    // notizia d'apertura sul telefono ingrandita con + e − nel gestionale (foto_meta.piccola.zoom_m, 1-3, 03.11.2026)
    // ingrandimento di ogni posto (foto_meta.zoom_posti { <posto>: 1-3 }, 05.11.2026): lib/foto-card.ts zoomPosto
    ...(() => {
      const o = {}
      for (const [k, v] of Object.entries(r.foto_meta?.zoom_posti || {})) {
        // <posto>_s: scala della foto intera rimpicciolita (gestionale PostiFoto scalaIntera, 09.12.2026)
        const base = k.endsWith('_s') ? k.slice(0, -2) : k
        if (!['articolo_m', 'apertura', 'regione', 'riga', 'mini', 'card', 'continua', 'un16', 'un1', 'rubrica_ap', 'rubrica', 'tag', 'evidenza', 'rubrica_ev', 'rubrica_ev_m'].includes(base)) continue
        if (base !== k) { if (Number(v) >= 1) o[k] = Math.round(Math.min(4, Number(v)) * 10000) / 10000; continue }
        // sotto il 100% fino al 50% (foto intera, 09.12.2026)
        if (Number(v) > 0 && Number(v) !== 1) o[k] = Math.round(Math.max(0.5, Math.min(3, Number(v))) * 100) / 100
      }
      // Zoom sotto il 100% senza la scala della foto intera (<posto>_s, arrivata il 09.12.2026: gli zoom messi prima ne
      // sono senza): il sito ingrandiva e tagliava la foto invece di mostrarla intera come l'anteprima del gestionale
      // (Cirano, 09.12.2026, Cinepanettone). La si calcola qui dalle misure della foto (FOCUS w/h), come PostiFoto scalaIntera.
      const R = { apertura: 4 / 3, regione: 1, riga: 4 / 3, rubrica_ap: 16 / 9, rubrica: 16 / 10, card: 4 / 3, continua: 4 / 3, tag: 617 / 350, mini: 1, un16: 16 / 9, un1: 1 }
      const altaAp = r.foto_meta?.apertura_alta === true ? 150 : Math.max(0, Math.min(150, Number(r.foto_meta?.apertura_alta) || 0))
      for (const [k, rk] of Object.entries(R)) {
        const z = Number(o[k])
        if (!(z > 0 && z < 1) || o[k + '_s']) continue
        const v = r.foto_meta?.foto_posti?.[k]
        const u = v === 'grande' ? r.foto_grande : (typeof v === 'string' && /^https:\/\//.test(v) ? v : r.foto_piccola || r.foto_grande)
        const fc = u && FOCUS[u]
        const ar = fc && fc.w && fc.h ? fc.w / fc.h : null
        if (!ar) continue
        const rr = k === 'apertura' && altaAp ? 700 / (525 + altaAp) : rk
        o[k + '_s'] = Math.round(Math.min(4, Math.max(1, z * Math.max(ar / rr, rr / ar))) * 10000) / 10000
      }
      // apertura sul telefono: lo zoom e' in foto_meta.piccola.zoom_m, la scala della foto intera viaggia qui (09.12.2026)
      if (Number(r.foto_meta?.piccola?.zoom_m) < 1 && Number(r.foto_meta?.piccola?.zoom_m_s) >= 1) o.apertura_m_s = Math.round(Math.min(4, Number(r.foto_meta.piccola.zoom_m_s)) * 10000) / 10000
      return Object.keys(o).length ? { zoom_posti: o } : {}
    })(),
    // foto alzata (foto_meta.alza_posti { articolo_m: 0-40 }, 09.11.2026): app/news/[slug]/page.tsx
    // anche la prima pagina sul telefono (alza_posti.apertura_m, 11.11.2026): components/HomeLocale.tsx LeadOrizzontale
    ...(() => {
      const o = {}
      for (const k of ['articolo_m', 'apertura_m']) { const v = Number(r.foto_meta?.alza_posti?.[k]); if (v > 0) o[k] = Math.min(40, Math.round(v)) }
      return Object.keys(o).length ? { alza_posti: o } : {}
    })(),
    // altezza della scheda «In evidenza» nella rubrica (foto_meta.altezza_posti, 11.11.2026): computer 220-560, telefono 220-480
    ...(() => {
      const o = {}, lim = { rubrica_ev: 560, rubrica_ev_m: 480 }
      for (const [k, max] of Object.entries(lim)) { const v = Number(r.foto_meta?.altezza_posti?.[k]); if (v > 220) o[k] = Math.min(max, Math.round(v)) }
      return Object.keys(o).length ? { altezza_posti: o } : {}
    })(),
    // apertura della prima pagina 150 px piu' alta (foto_meta.apertura_alta, 05.11.2026)
    // da 1 a 150 px con la barra verde (05.11.2026); true dei primi articoli = 150
    ...(r.foto_meta?.apertura_alta === true ? { apertura_alta: 150 } : Number(r.foto_meta?.apertura_alta) > 0 ? { apertura_alta: Math.min(150, Math.round(Number(r.foto_meta.apertura_alta))) } : {}),
    // anche sotto il 100%, fino all'80% (05.11.2026)
    ...(Number(r.foto_meta?.piccola?.zoom_m) > 0 && Number(r.foto_meta.piccola.zoom_m) !== 1 ? { apertura_zoom_m: Math.max(0.5, Math.min(3, Number(r.foto_meta.piccola.zoom_m))) } : {}),
    ...(Number(r.foto_meta?.card?.alza_rel) ? { card_alza_rel: Math.max(-40, Math.min(40, Math.round(Number(r.foto_meta.card.alza_rel)))) } : {}),
  }
}

// updated_at vale solo per gli articoli NATI nel gestionale: quelli importati da Webflow
// hanno come updated_at il giorno dell'importazione (un articolo del 2018 "aggiornato" nel
// 2026 sarebbe una finta freschezza, che Google penalizza). Sotto l'ora dalla data non conta.
const ORA = 3600e3
function modificato(r) {
  const t = s => { const v = Date.parse(s || ''); return Number.isFinite(v) ? v : null }
  const data = t(r.data), creato = t(r.created_at), agg = t(r.updated_at)
  if (data === null || creato === null || agg === null) return null
  if (Math.abs(creato - data) > 3 * 24 * ORA) return null
  if (MASSA.has(Math.floor(agg / (10 * 60e3)))) return null
  return agg - Math.max(data, creato) > ORA ? new Date(agg).toISOString() : null
}

// web_articoli.box_cta -> solo i campi noti, stringhe pulite. Senza link e senza evento
// collegato il box non avrebbe bottone: si scarta. { tipo: 'nessuno' } = la redazione
// non vuole nessun box, nemmeno quello automatico: passa cosi' com'e'.
function boxCta(b) {
  if (b && typeof b === 'object' && b.tipo === 'nessuno') return { tipo: 'nessuno' }
  if (!b || typeof b !== 'object' || !['evento', 'prodotto'].includes(b.tipo)) return null
  const s = v => (typeof v === 'string' && v.trim()) ? v.trim() : null
  const out = { tipo: b.tipo }
  for (const k of ['evento_id', 'titolo', 'data', 'ora', 'luogo', 'prezzo', 'testo', 'url', 'bottone', 'fino_al']) if (s(b[k])) out[k] = s(b[k])
  // piu' date collegate (es. stesso tour in due citta'): chiave solo se sono almeno due
  const ids = Array.isArray(b.eventi_ids) ? [...new Set(b.eventi_ids.map(s).filter(Boolean))] : []
  if (b.tipo === 'evento' && ids.length > 1) out.eventi_ids = ids
  return out.url || out.evento_id ? out : null
}

// scrittura nello stesso stile del file esistente: indent 1 spazio, CRLF
const readJson = f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))
// senzaTrattinoDeep: il trattino lungo (em dash) non deve mai arrivare sul sito
const writeJson = (f, data) => fs.writeFileSync(path.join(CONTENT, f), JSON.stringify(senzaTrattinoDeep(data), null, 1).replace(/\n/g, '\r\n'))

const { url, key } = loadCreds()
let scaricati = 0   // byte ricevuti dal gestionale, per il riepilogo nel log
// Crop automatico delle foto hero (scripts/hero-crop.mjs): { <url foto>: pos_y 0-100 }
// Video della settimana scelti nel gestionale (Articoli > Video della settimana):
// Il nostro video dentro il testo, se e' lo stesso del video dell'articolo, usa il fotogramma scelto nel
// gestionale (foto_meta.video_poster) e non quello automatico salvato nel corpo (02.11.2026).
function posterNelTesto(corpo, video, poster) {
  if (!corpo || !video || typeof poster !== 'string' || !/^https:\/\/media\.tuttoitalia\.ch\//.test(poster)) return corpo
  const id = (String(video).match(/\/video\/pub\/([0-9a-f-]{36})\./i) || [])[1]
  if (!id) return corpo
  return corpo.replace(/<video\b[^>]*>[\s\S]*?<\/video>/gi, v => {
    if (!v.includes(`/video/pub/${id}.`)) return v
    return /\bposter=("[^"]*"|'[^']*')/i.test(v)
      ? v.replace(/\bposter=("[^"]*"|'[^']*')/i, `poster="${poster.replace(/"/g, '&quot;')}"`)
      : v.replace(/^<video\b/i, `<video poster="${poster.replace(/"/g, '&quot;')}"`)
  })
}

// impostazioni.video_settimana = { ids } (non il vecchio flag Webflow, acceso su ~60 articoli vecchi)
let VIDEO_SETTIMANA = new Set()
// tipo per ogni id: «settimana», «mese» o «evidenza», con la data «fino» (Regia > Video, 27.10.2026)
let VIDEO_TIPO = new Map()
try {
  const r = await fetch(`${url}/rest/v1/impostazioni?chiave=eq.video_settimana&select=valore`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  const j = r.ok ? await r.json() : []
  const oggiZh = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  const voci = j[0]?.valore?.voci || {}
  for (const id of (Array.isArray(j[0]?.valore?.ids) ? j[0].valore.ids : [])) {
    const v = voci[id]
    if (v?.fino && v.fino < oggiZh) continue // scelta scaduta
    VIDEO_SETTIMANA.add(id)
    VIDEO_TIPO.set(id, ['settimana', 'mese', 'evidenza'].includes(v?.tipo) ? v.tipo : 'settimana')
  }
} catch { /* nessuna scelta: ultimi video pubblicati */ }
// Punto focale delle foto (scripts/foto-focus.mjs): volti + analisi del contenuto,
// per non tagliare le teste negli spazi del sito. { <url>: { w, h, ft, fb, pa } }
let FOCUS = {}
// Appena scritta da foto-focus.mjs nello stesso giro: niente seconda lettura dal database.
try {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, '.cache-sync', 'foto-focus.json'), 'utf8'))
  if (process.env.GITHUB_RUN_ID && c.run === process.env.GITHUB_RUN_ID && c.valore && typeof c.valore === 'object') FOCUS = c.valore
} catch { /* nessuna copia di questo giro */ }
if (!Object.keys(FOCUS).length) try {
  const r = await fetch(`${url}/rest/v1/impostazioni?chiave=eq.foto_focus_cache&select=valore`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  const t = r.ok ? await r.text() : '[]'
  scaricati += t.length
  const j = JSON.parse(t)
  FOCUS = (j[0]?.valore && typeof j[0].valore === 'object') ? j[0].valore : {}
} catch { /* senza dati: taglio al centro */ }
// Tag gemelli uniti (gestionale, pagina Tag -> tabella web_tag_alias) e titolo/introduzione
// delle pagine tag (web_tag_info). Il sito li applica in lib/content.ts; i 301 delle
// varianti li scrive scripts/genera-redirect.mjs. Se la tabella non c'e' o non risponde
// si tiene il file gia' presente: mai svuotarlo per un errore di rete.
async function syncTabellaTag(tabella, select, file, forma) {
  try {
    const r = await fetch(`${url}/rest/v1/${tabella}?select=${select}&limit=20000`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    if (!r.ok) { console.log(`   ! ${tabella} non leggibile (HTTP ${r.status}): resta content/${file}`); return }
    const dati = forma(await r.json())
    if (DRY) { console.log(`   ${tabella}: ${Object.keys(dati).length} voci (DRY, non scritto)`); return }
    writeJson(file, dati)
    console.log(`   ${tabella}: ${Object.keys(dati).length} voci -> content/${file}`)
  } catch (e) { console.log(`   ! ${tabella}: ${e?.message}, resta content/${file}`) }
}
await syncTabellaTag('web_tag_alias', 'alias_slug,canonico_slug,canonico_nome&order=alias_slug', 'tag-alias.json',
  d => d.filter(a => a.alias_slug && a.canonico_slug && a.alias_slug !== a.canonico_slug))
await syncTabellaTag('web_tag_info', 'slug,titolo,intro&order=slug', 'tag-info.json',
  d => Object.fromEntries(d.filter(t => t.slug && (t.titolo || t.intro)).map(t => [t.slug, { titolo: t.titolo || null, intro: t.intro || null }])))
// Profili pubblici dei collaboratori (gestionale, Collaboratori > Profili pubblici): genere per
// il pulsante "Contatta il collaboratore / la collaboratrice" e spunte dei contatti visibili.
// Senza file (tabella assente) il sito non mostra nessun contatto: e' il default voluto.
// Il nome serve agli autori aggiunti dal gestionale (Nuovo autore): non stanno in
// autori-profili.json e lib/content.ts gli costruisce la pagina /team da qui (31.10.2026).
await syncTabellaTag('autori_pubblici', 'slug,nome,genere,mostra_email,mostra_linkedin,mostra_twitter&order=slug', 'collaboratori-visibilita.json',
  d => Object.fromEntries(d.filter(a => a.slug).map(a => [a.slug, { nome: a.nome || null, genere: a.genere || null, email: a.mostra_email === true, linkedin: a.mostra_linkedin === true, twitter: a.mostra_twitter === true }])))
// Fotografi (gestionale, Articoli > Fotografi -> impostazioni.fotografi): sezione «I nostri fotografi»
// in Chi siamo, pagine /fotografi/<slug> e «Foto di ...» sotto le gallerie. Solo i visibili, senza
// le firme (servono solo al riconoscimento nel gestionale).
await syncTabellaTag('impostazioni', 'valore&chiave=eq.fotografi', 'fotografi.json',
  d => (Array.isArray(d?.[0]?.valore?.lista) ? d[0].valore.lista : [])
    .filter(f => f && f.slug && f.nome && f.attivo !== false)
    .map(f => ({ slug: f.slug, nome: f.nome, foto: f.foto || null, bio: f.bio || {}, paese: f.paese || null, comune: f.comune || null, comune_l: f.comune_l || {}, esterno: f.esterno === true, sito: f.sito || null, instagram: f.instagram || null, facebook: f.facebook || null, altro: f.altro || null })))
// PAGINAZIONE: PostgREST ritorna max 1000 righe per richiesta. Con tutti gli articoli
// gestiti dal gestionale (>2000) un fetch singolo troncava a 1000 e gli altri non si
// aggiornavano piu'. Qui si scorre a pagine finche' non arrivano tutti.
// Data futura = non ancora online (05.11.2026): un articolo programmato per il 25.11 era gia' in prima
// pagina perche' lo stato era «pubblicato». Qualunque stato abbia, un articolo (e ogni sua traduzione,
// che ha la stessa data) resta fuori dalla build finche' la sua data non arriva. All'ora giusta il cron
// pubblica-programmati del gestionale mette in coda la ricostruzione che lo porta online.
// ORA_BUILD da fuori: uscita programmata al minuto (rebuild-nuovo-sito.yml input «alle», 09.12.2026), la build parte
// prima e include gli articoli fino a quell'ora; il workflow li mette online solo a quell'ora. Mai piu' di 40 minuti avanti.
const ORA_BUILD = (() => { const t = Date.parse(process.env.ORA_BUILD || ''); return Number.isFinite(t) && t > Date.now() && t - Date.now() < 40 * 60_000 ? new Date(t).toISOString() : new Date().toISOString() })()
const FILTRO = `pubblica_nuovo_sito=eq.true&stato=eq.pubblicato&or=(data.is.null,data.lte.${encodeURIComponent(ORA_BUILD)})`
async function getJson(q) {
  const res = await fetch(`${url}/rest/v1/${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!res.ok) { console.error('Supabase', res.status, await res.text()); process.exit(1) }
  const t = await res.text()
  scaricati += t.length
  return JSON.parse(t)
}
async function fetchPagine(select) {
  const out = []; const page = 1000
  for (let offset = 0; ; offset += page) {
    const d = await getJson(`web_articoli?${FILTRO}&select=${select}&order=id&limit=${page}&offset=${offset}`)
    out.push(...d)
    if (d.length < page) break
  }
  return out
}
// DOWNLOAD INCREMENTALE: riscaricare a ogni rebuild tutti gli articoli (select=*, circa
// 12 MB) consumava da solo buona parte dell'egress gratuito di Supabase (5 GB al mese per
// tutta l'organizzazione, superato a ottobre 2026). Con la copia del giro precedente si
// chiedono solo id + updated_at (il trigger web_articoli_touch lo aggiorna a ogni modifica)
// e si scaricano per intero solo le righe nuove o cambiate. Il risultato e' identico al
// download completo: stesse righe, stesso ordine.
const CACHE = path.join(ROOT, '.cache-sync', 'web_articoli.json')
async function fetchRighe() {
  const completo = process.argv.includes('--completo') || process.env.SYNC_COMPLETO === '1'
  let copia = null
  if (!completo && fs.existsSync(CACHE)) {
    try { const c = JSON.parse(fs.readFileSync(CACHE, 'utf8')); if (Array.isArray(c?.righe)) copia = c.righe } catch { /* copia rovinata: download completo */ }
  }
  if (!copia) {
    console.log(`Download completo${completo ? ' (richiesto)' : ' (nessuna copia del giro precedente)'}`)
    return fetchPagine('*')
  }
  const vecchie = new Map(copia.filter(r => r?.id).map(r => [r.id, r]))
  // Non basta updated_at: il trigger web_articoli_touch nel DB non c'e' (scoperto il
  // 12.10.2026, articolo ripubblicato rimasto vecchio online). Una ripubblicazione cambia
  // comunque published_at, un cambio di data cambia data.
  // 03.11.2026: un articolo con lingua/rubrica corrette (es. da 'de'/'sport-german' a 'it'/'sport')
  // SENZA cambiare quei tre campi restava in cache nella vecchia lingua (usciva solo in tedesco).
  // Si confrontano quindi anche lang e categoria_slug: cosi' un cambio di lingua o rubrica fa
  // sempre riscaricare la riga. Due campi corti in piu' nell'elenco: egress trascurabile.
  // 20.11.2026: anche video_link. Un video aggiunto dopo la pubblicazione non cambiava nessuno degli
  // altri campi: l'articolo restava senza video online e non usciva fra i «Video del mese».
  const CHIAVI = ['updated_at', 'published_at', 'data', 'lang', 'categoria_slug', 'video_link']
  const elenco = await fetchPagine('id,' + CHIAVI.join(','))
  const cambiati = new Set(elenco.filter(x => {
    const v = vecchie.get(x.id)
    return !v || !x.updated_at || CHIAVI.some(k => (v[k] ?? null) !== (x[k] ?? null))
  }).map(x => x.id))
  const nuove = new Map()
  const lista = [...cambiati]
  for (let i = 0; i < lista.length; i += 80) {
    const lotto = lista.slice(i, i + 80).map(id => `"${id}"`).join(',')
    for (const r of await getJson(`web_articoli?id=in.(${encodeURIComponent(lotto)})&${FILTRO}&select=*`)) nuove.set(r.id, r)
  }
  // una riga cambiata e poi tolta dal sito fra le due letture non arriva: resta fuori, come col completo
  console.log(`Download incrementale: ${cambiati.size} articoli nuovi o cambiati su ${elenco.length}`)
  return elenco.map(x => cambiati.has(x.id) ? nuove.get(x.id) : vecchie.get(x.id)).filter(Boolean)
}
const righe = await fetchRighe()
console.log(`Articoli marcati "nuovo sito" e pubblicati: ${righe.length} (dal gestionale ${Math.round(scaricati / 1024)} KB)`)
if (!DRY) {
  fs.mkdirSync(path.dirname(CACHE), { recursive: true })
  fs.writeFileSync(CACHE, JSON.stringify({ creato: new Date().toISOString(), righe }))
}
if (righe.length === 0) { console.log('Niente da sincronizzare.'); process.exit(0) }

// Modifiche di massa (script che ritoccano tag o campi su centinaia di articoli insieme,
// es. il re-tag dei 378 articoli 2026 del 12.10.2026): non sono aggiornamenti del testo,
// quindi non diventano dateModified. Soglia: 20 articoli nella stessa finestra di 10 minuti.
const MASSA = (() => {
  const conta = new Map()
  for (const r of righe) { const v = Date.parse(r.updated_at || ''); if (Number.isFinite(v)) { const k = Math.floor(v / (10 * 60e3)); conta.set(k, (conta.get(k) || 0) + 1) } }
  return new Set([...conta].filter(([, n]) => n >= 20).map(([k]) => k))
})()

const articoli = readJson('articoli.json')
const categorie = readJson('categorie.json')
const bySlug = new Map(articoli.map((a, i) => [a.slug, i]))
const catSet = new Set(categorie.map(c => `${c.slug}__${c.lang}`))

// Stesso articolo = stesso id (o lo stesso id Webflow per quelli importati), non stesso slug:
// fondendo solo per slug, uno slug corretto nel gestionale lasciava nell'archivio anche la
// voce col vecchio slug, la pagina vecchia restava online e il suo redirect 301 veniva
// saltato perche' "la pagina esiste" (13.10.2026, 33 slug troncati corretti).
const byId = new Map(articoli.map((a, i) => [String(a.id), i]))
let nuovi = 0, aggiornati = 0, catNuove = 0, rinominati = 0
for (const r of righe) {
  if (!r.slug || !r.lang) { console.log(`   ! saltato (slug/lang mancante): ${r.id}`); continue }
  const a = convert(r)
  const iPrima = byId.get(String(r.id)) ?? (r.webflow_id ? byId.get(String(r.webflow_id)) : undefined)
  if (iPrima !== undefined && articoli[iPrima] && articoli[iPrima].slug !== a.slug && !bySlug.has(a.slug)) {
    const vecchioSlug = articoli[iPrima].slug
    bySlug.delete(vecchioSlug)
    bySlug.set(a.slug, iPrima)
    articoli[iPrima] = { ...articoli[iPrima], slug: a.slug }
    console.log(`   ~ slug cambiato: ${vecchioSlug} -> ${a.slug}`)
    rinominati++
  }
  if (bySlug.has(a.slug)) {
    // Tag: se nel gestionale l'articolo non ne ha (succede per centinaia di articoli importati
    // da Webflow), si tengono quelli dell'archivio. Senza, il sito perdeva ~4.000 tag:
    // niente "Argomenti" sotto l'articolo e pagine /tags/ sparite (01.10.2026).
    const vecchio = articoli[bySlug.get(a.slug)]
    if (!a.tags.length && Array.isArray(vecchio?.tags) && vecchio.tags.length) a.tags = vecchio.tags
    articoli[bySlug.get(a.slug)] = a; aggiornati++
  } else { articoli.push(a); bySlug.set(a.slug, articoli.length - 1); nuovi++ }
  const ck = `${a.category_slug}__${a.lang}`
  if (a.category_slug && !catSet.has(ck)) {
    categorie.push({ id: 'gest-' + slugify(a.category_slug) + '-' + a.lang, name: a.category_name || a.category_slug, slug: a.category_slug, lang: a.lang })
    catSet.add(ck); catNuove++
    console.log(`   + categoria nuova: ${a.category_slug} (${a.lang})`)
  }
}
// Voci rimaste col vecchio slug da giri precedenti (gia' duplicate prima di questa correzione):
// se lo stesso id compare due volte, resta solo quella con lo slug attuale del gestionale.
const slugAttuale = new Map(righe.filter(r => r.slug).flatMap(r => [[String(r.id), r.slug], ...(r.webflow_id ? [[String(r.webflow_id), r.slug]] : [])]))
const primaDiPulire = articoli.length
for (let i = articoli.length - 1; i >= 0; i--) {
  const s = slugAttuale.get(String(articoli[i].id))
  if (s && articoli[i].slug !== s && articoli.some(x => x.slug === s)) {
    console.log(`   - tolta voce col vecchio slug: ${articoli[i].slug}`)
    articoli.splice(i, 1)
  }
}
console.log(`Riepilogo: nuovi ${nuovi}, aggiornati ${aggiornati}, slug cambiati ${rinominati}, voci vecchie tolte ${primaDiPulire - articoli.length}, categorie nuove ${catNuove}`)

// ── Collegamenti fra lingue decisi nel gestionale ──────────────────────────
// «Traduci + collega» salva sulle righe versione_it/de/fr/en (id delle sorelle).
// Sono il collegamento ESATTO: build-traduzioni.mjs li preferisce agli indizi
// (foto, data, numeri del titolo), che sbagliano quando una versione ha
// un'altra copertina o un'altra data.
const perId = new Map(righe.map(r => [r.id, r]))
// Si seguono i rimandi per qualche giro: una versione DE puo' puntare solo alla IT
// e la IT alle altre.
for (let giro = 0; giro < 3; giro++) {
  const daCercare = new Set()
  for (const r of perId.values()) for (const l of ['it', 'de', 'fr', 'en']) {
    const v = r['versione_' + l]
    if (v && !perId.has(v)) daCercare.add(v)
  }
  if (!daCercare.size) break
  const lista = [...daCercare]
  for (let i = 0; i < lista.length; i += 80) {
    const lotto = lista.slice(i, i + 80).map(id => `"${id}"`).join(',')
    const r2 = await fetch(`${url}/rest/v1/web_articoli?id=in.(${encodeURIComponent(lotto)})&select=id,slug,lang,stato,pubblica_nuovo_sito,versione_it,versione_de,versione_fr,versione_en`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    if (r2.ok) for (const x of await r2.json()) perId.set(x.id, x)
    else console.log(`   ! collegamenti: lettura versioni non riuscita (${r2.status})`)
  }
}
// Gruppi: un articolo e tutte le versioni che punta (o che lo puntano).
const capo = new Map()
const trova = id => { while (capo.get(id) && capo.get(id) !== id) id = capo.get(id); return id }
const unisci = (a, b) => { capo.set(a, capo.get(a) || a); capo.set(b, capo.get(b) || b); const ra = trova(a), rb = trova(b); if (ra !== rb) capo.set(rb, ra) }
for (const r of perId.values()) {
  capo.set(r.id, capo.get(r.id) || r.id)
  for (const l of ['it', 'de', 'fr', 'en']) { const v = r['versione_' + l]; if (v && perId.has(v)) unisci(r.id, v) }
}
const gruppiGest = new Map()
for (const r of perId.values()) {
  if (!r.slug || !r.lang || r.stato !== 'pubblicato' || !r.pubblica_nuovo_sito) continue   // solo cio' che sta sul sito
  const k = trova(r.id)
  if (!gruppiGest.has(k)) gruppiGest.set(k, [])
  gruppiGest.get(k).push(r)
}
const collegamenti = {}
for (const g of gruppiGest.values()) {
  if (g.length < 2) continue
  if (new Set(g.map(r => r.lang)).size !== g.length) {
    // Due versioni nella stessa lingua («Traduci + collega» lanciato due volte, 16.11.2026): vale la serie
    // che la versione italiana indica. Anche i doppioni rimandano a quella serie, cosi' restano la stessa
    // notizia (una voce sola in /foto, la scelta «Mai» vale per tutti) invece di fare gruppo a parte.
    const it = g.filter(r => r.lang === 'it')
    if (it.length !== 1) continue
    const serie = { it: it[0] }
    for (const l of ['de', 'fr', 'en']) {
      const diLingua = g.filter(r => r.lang === l)
      const v = diLingua.find(r => r.id === it[0]['versione_' + l]) || (diLingua.length === 1 ? diLingua[0] : null)
      if (v) serie[l] = v
    }
    for (const a of g) collegamenti[a.slug] = Object.fromEntries(Object.entries(serie).filter(([l]) => l !== a.lang).map(([l, b]) => [l, b.slug]))
    continue
  }
  for (const a of g) collegamenti[a.slug] = Object.fromEntries(g.filter(b => b.slug !== a.slug).map(b => [b.lang, b.slug]))
}
console.log(`Collegamenti fra lingue dal gestionale: ${Object.keys(collegamenti).length} articoli`)

// ── Le traduzioni seguono i tagli della versione italiana (Cirano, 18.11.2026) ──
// Punto, ingrandimento, altezza e foto scelta per ogni posto si decidono una volta sola
// sull'articolo italiano: de/fr/en li prendono da li', computer e telefono. Ogni giro
// riparte da convert(), quindi togliere un taglio in italiano lo toglie anche nelle lingue.
const TAGLI = ['foto_altezza', 'foto_pos_y', 'foto_zoom', 'foto_pos_x', 'thumb_formato', 'thumb_pos_x', 'thumb_pos_y',
  'rubrica_pos', 'tag_pos', 'card_focus', 'card_alza', 'card_alza_rel', 'card_pos_mini', 'card_pos_riga',
  'foto_posti', 'zoom_posti', 'alza_posti', 'altezza_posti', 'apertura_alta', 'apertura_zoom_m', 'foto_posto', 'foto_posto_focus',
  // anche le foto stesse: una traduzione rimasta con la foto di prima (altro file, altre proporzioni)
  // con lo stesso punto usciva tagliata diversa (Gianna Nannini, 18.11.2026)
  'image', 'thumb', 'focus_image', 'focus_thumb']
{
  const perSlug = new Map(articoli.map(a => [a.slug, a]))
  let seguono = 0
  for (const a of articoli) {
    if (a.lang === 'it') continue
    const it = perSlug.get(collegamenti[a.slug]?.it)
    if (!it || it.lang !== 'it') continue
    if (!it.image && !it.thumb) continue
    for (const k of TAGLI) { if (it[k] !== undefined) a[k] = it[k]; else delete a[k] }
    seguono++
  }
  console.log(`Tagli delle foto presi dalla versione italiana: ${seguono} traduzioni`)
}

if (DRY) { console.log('DRY: nessuna scrittura.'); process.exit(0) }
writeJson('articoli.json', articoli)
if (catNuove) writeJson('categorie.json', categorie)
fs.writeFileSync(path.join(CONTENT, 'traduzioni-gestionale.json'), JSON.stringify(collegamenti) + '\n')
// Descrizioni delle singole foto delle gallerie (foto_meta.galleria, scritte a mano nel gestionale o
// dal lavoro automatico tag-foto-cron.ts): { <url>: { it, de, fr, en, p: [parole chiave] } }.
// Le usano le pagine /foto e le gallerie degli articoli per alt, didascalie e ricerca (lib/foto-meta.ts).
const fotoMeta = {}
for (const r of righe) {
  for (const [u, m] of Object.entries(r.foto_meta?.galleria || {})) {
    if (!m || typeof m !== 'object' || !String(m.alt || '').trim() || fotoMeta[u]) continue
    const v = { [r.lang]: String(m.alt).trim() }
    for (const [l, t] of Object.entries(m.alt_i18n || {})) if (typeof t === 'string' && t.trim() && !v[l]) v[l] = t.trim()
    if (Array.isArray(m.parole) && m.parole.length) v.p = m.parole.slice(0, 6)
    fotoMeta[u] = v
  }
}
fs.writeFileSync(path.join(CONTENT, 'foto-meta.json'), JSON.stringify(senzaTrattinoDeep(fotoMeta)) + '\n')
console.log(`Descrizioni foto: ${Object.keys(fotoMeta).length}`)
// Punto di ritaglio delle foto di galleria scelto nel gestionale («Posiziona la foto», foto_meta.fuoco, 16.11.2026):
// { <url>: "x% y%" } per copertine e miniature delle pagine Foto (lib/foto-meta.ts fuocoFoto). Vale la versione italiana.
const fotoFuoco = {}
{
  const n = v => Math.max(0, Math.min(100, Math.round(Number(v))))
  for (const r of [...righe].sort((a, b) => (a.lang === 'it' ? 0 : 1) - (b.lang === 'it' ? 0 : 1))) {
    for (const [u, p] of Object.entries(r.foto_meta?.fuoco || {})) {
      if (fotoFuoco[u] || !p || typeof p !== 'object' || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) continue
      fotoFuoco[u] = `${n(p.x)}% ${n(p.y)}%`
    }
  }
}
fs.writeFileSync(path.join(CONTENT, 'foto-fuoco.json'), JSON.stringify(fotoFuoco) + '\n')
// Notizie locali («Solo per una zona», foto_meta.zona del gestionale): { <slug>: [numeri UST dei comuni] }.
// components/ZoneNotizie.tsx nasconde le loro card a chi non è nella zona; la pagina resta aperta a tutti.
const zoneNotizie = {}
for (const r of righe) {
  const c = r.foto_meta?.zona?.comuni
  if (r.slug && Array.isArray(c) && c.length) zoneNotizie[r.slug] = c.map(Number).filter(Number.isFinite)
}
fs.writeFileSync(path.join(ROOT, 'public', 'zone-notizie.json'), JSON.stringify(zoneNotizie) + '\n')
console.log(`Notizie con zona: ${Object.keys(zoneNotizie).length}`)
console.log('Scritto content/articoli.json' + (catNuove ? ' + content/categorie.json' : '') + '. Ora: build + deploy.')
