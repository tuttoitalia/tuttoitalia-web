// Scelta dei banner nel browser (23.11.2026). Prima ogni spazio di ogni pagina vista chiamava
// l'ad-server del gestionale (my.tuttoitalia.ch/api/pubblico/banner, ~17'000 chiamate al giorno su
// Vercel). Ora il server Hostpoint copia una volta al giorno (e con «Pubblica urgente») l'istantanea di tutti i banner attivi in
// media.tuttoitalia.ch/ad/banner.json e qui si applica la STESSA logica dell'ad-server
// (tuttoitalia-platform src/app/api/pubblico/banner/route.ts e i suoi lib: geo-visitatore,
// banner-pagine, banner-precedenza, banner-italia). Se cambia la logica la', va cambiata anche qui.
// Si torna all'ad-server (risposta identica a prima) quando: istantanea assente o vecchia,
// luogo del lettore sconosciuto oppure visualizzazione per paese dal gestionale (window.__ANT).
import { luogoBanner, paginaBanner } from '@/lib/banner-luogo'
import { eRobot } from '@/lib/robot'
import { posizioneBanner } from '@/lib/residenza'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const ISTANTANEA = 'https://media.tuttoitalia.ch/ad/banner.json'
// si pubblica una volta al giorno alle 00:05 (piu' «Pubblica urgente» dalla Mappa banner): oltre 26 ore il cron e' fermo
const VECCHIA_MS = 26 * 3600_000

type Zona = 'italiana' | 'francese' | 'tedesca'
type Geo = { modo?: string; paesi?: string[]; zone?: Zona[]; cantoni?: string[]; citta?: string[] }
type Pagine = { modo?: string; percorsi?: string[] }
type B = {
  campagna?: string; id: string; imageUrl: string; clickUrl: string; cliente: string; posizione: string
  fallback: boolean; peso: number; pixel?: string; geo?: Geo; pagine?: Pagine; fisso?: boolean
  salvato?: string; gruppo?: string | null; zona?: { comuni: number[]; paesi: string[]; estero: number[] }
}
type Istantanea = { v: number; generato: string; oggi: string; inline2: 'uguale' | 'diverso'; banner: B[] }
type Visitatore = { country: string; region: string; cap: string; city: string; zona: Zona | null; comuni?: number[]; esteri?: number[] }

const CANTONE_ZONA: Record<string, Zona> = {
  TI: 'italiana',
  GE: 'francese', VD: 'francese', NE: 'francese', JU: 'francese', VS: 'francese', FR: 'francese',
  BE: 'tedesca', GR: 'tedesca', ZH: 'tedesca', LU: 'tedesca', UR: 'tedesca', SZ: 'tedesca',
  OW: 'tedesca', NW: 'tedesca', GL: 'tedesca', ZG: 'tedesca', SO: 'tedesca', BS: 'tedesca',
  BL: 'tedesca', SH: 'tedesca', AR: 'tedesca', AI: 'tedesca', SG: 'tedesca', AG: 'tedesca', TG: 'tedesca',
}

let pIst: Promise<Istantanea | null> | null = null
function istantanea(): Promise<Istantanea | null> {
  if (!pIst) pIst = fetch(ISTANTANEA, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
    .then((j: Istantanea | null) => (j && j.v === 1 && Array.isArray(j.banner) && Date.now() - Date.parse(j.generato) < VECCHIA_MS ? j : null))
    .catch(() => null)
  return pIst
}

// Luogo del lettore: /api/pubblico/luogo-banner (funzione edge, connessione piu' CAP o posizione scelta
// sul sito, con i comuni per le campagne a zona), una volta per sessione e per posizione scelta
const SS_GEO = 'luogo-banner'
let pGeo: { k: string; p: Promise<Visitatore | null> } | null = null
function visitatoreIp(): Promise<Visitatore | null> {
  const k = posizioneBanner()
  if (pGeo && pGeo.k === k) return pGeo.p
  try { const v = JSON.parse(sessionStorage.getItem(SS_GEO) || 'null'); if (v && v.k === k && v.v && typeof v.v.country === 'string') { pGeo = { k, p: Promise.resolve(v.v) }; return pGeo.p } } catch { /* privata */ }
  const p = fetch(`${ADMIN}/api/pubblico/luogo-banner${k ? '?' + k.slice(1) : ''}`).then(r => (r.ok ? r.json() : null)).then((g: any) => {
    if (!g) return null
    const v: Visitatore = {
      country: String(g.country || '').toUpperCase(), region: String(g.region || '').toUpperCase(), cap: String(g.cap || ''), city: String(g.city || ''), zona: g.zona || null,
      comuni: Array.isArray(g.comuni) ? g.comuni.map(Number) : [], esteri: Array.isArray(g.esteri) ? g.esteri.map(Number) : [],
    }
    try { sessionStorage.setItem(SS_GEO, JSON.stringify({ k, v })) } catch { /* privata */ }
    return v
  }).catch(() => null)
  pGeo = { k, p }
  return p
}

function bannerVisibile(geo: Geo | undefined, v: Visitatore): boolean {
  const modo = geo?.modo
  if (!geo || !modo || modo === 'tutti') return true
  const inCH = v.country === 'CH'
  switch (modo) {
    case 'ch': return inCH
    case 'estero': return !!v.country && !inCH
    case 'italia': return v.country === 'IT'
    case 'personalizzato': {
      const paesi = (geo.paesi || []).map(p => p.toUpperCase())
      if (paesi.length && v.country && paesi.includes(v.country)) return true
      if (geo.zone?.length && inCH && v.zona && geo.zone.includes(v.zona)) return true
      if (geo.cantoni?.length && inCH && v.region && geo.cantoni.map(c => c.toUpperCase()).includes(v.region)) return true
      if (geo.citta?.length && v.city && geo.citta.map(c => c.toLowerCase()).includes(v.city.toLowerCase())) return true
      return false
    }
    default: return true
  }
}

function normalizzaPercorso(v: string | null | undefined): string {
  let p = String(v ?? '').trim()
  if (!p) return ''
  if (/^https?:\/\//i.test(p)) { try { p = new URL(p).pathname } catch { return '' } }
  p = p.split(/[?#]/)[0]
  try { p = decodeURIComponent(p) } catch { /* resta */ }
  if (!p.startsWith('/')) p = '/' + p
  p = p.replace(/\/{2,}/g, '/').toLowerCase().replace(/^\/(de|fr|en)(?=\/|$)/, '').replace(/\/+$/, '')
  return p || '/'
}
function paginaCorrisponde(pagina: string, percorso: string): boolean {
  const pg = normalizzaPercorso(pagina), pc = normalizzaPercorso(percorso)
  if (!pg || !pc) return false
  if (pc === '/') return pg === '/'
  return pg === pc || pg.startsWith(pc + '/')
}
function bannerSuPagina(t: Pagine | undefined, pagina: string): boolean {
  const modo = t?.modo
  const percorsi = Array.isArray(t?.percorsi) ? t!.percorsi!.filter(Boolean) : []
  if (!modo || modo === 'tutte' || !percorsi.length) return true
  const pg = pagina ? normalizzaPercorso(pagina) : ''
  if (modo === 'solo') return !!pg && percorsi.some(p => paginaCorrisponde(pg, p))
  if (modo === 'tranne') return !pg || !percorsi.some(p => paginaCorrisponde(pg, p))
  return true
}

function inVigore(voci: B[]): B[] {
  const ord = voci.filter(v => !v.fallback).map((v, i) => ({ v, i }))
    .sort((a, b) => (a.v.salvato || '').localeCompare(b.v.salvato || '') || a.i - b.i)
  let set: B[] = []
  let fisso = false
  let gruppo: string | null | undefined = null
  for (const { v } of ord) {
    if (v.fisso) {
      if (fisso && v.gruppo && v.gruppo === gruppo) set.push(v)
      else { set = [v]; fisso = true; gruppo = v.gruppo }
    } else if (fisso) { set = [v]; fisso = false; gruppo = null }
    else set.push(v)
  }
  return set
}

const inItalia = (v: Visitatore) => v.country === 'IT' || v.country === 'SM' || v.country === 'VA'
function bannerItaliano(geo?: Geo) {
  const modo = geo?.modo
  if (modo === 'italia' || modo === 'estero') return true
  return modo === 'personalizzato' && (geo?.paesi || []).some(p => ['IT', 'SM', 'VA'].includes(p.toUpperCase()))
}
function pasqua(anno: number): Date {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(anno, mese - 1, giorno))
}
function vacanzeSvizzere(oggi: string): boolean {
  const [anno, mese, giorno] = oggi.split('-').map(Number)
  const md = mese * 100 + giorno
  if (md >= 1220 || md <= 106) return true
  if (md >= 131 && md <= 308) return true
  if (md >= 628 && md <= 821) return true
  if (md >= 926 && md <= 1025) return true
  const t = Date.UTC(anno, mese - 1, giorno), p = pasqua(anno).getTime(), g = 86_400_000
  return t >= p - 9 * g && t <= p + 15 * g
}
function bannerPerItalia(lista: B[], oggi: string): B[] {
  const vacanze = vacanzeSvizzere(oggi)
  return lista.flatMap(b => bannerItaliano(b.geo) ? [b]
    : vacanze && (!b.geo || !b.geo.modo || b.geo.modo === 'tutti') ? [{ ...b, peso: b.peso * 0.25 }]
    : [])
}

const esce = (b: B) => ({ id: b.id, imageUrl: b.imageUrl, clickUrl: b.clickUrl, cliente: b.cliente, peso: b.peso, ...(b.pixel ? { pixel: b.pixel } : {}) })

/** Stessa risposta di ?action=getBanners&position=… dell'ad-server, calcolata dall'istantanea. */
export function scegliDaIstantanea(ist: Istantanea, posizione: string, pagina: string, v0: Visitatore, luogoIt: boolean, foto: string | null): any[] {
  const tutti = ist.banner
  if (foto) {
    const suoi = tutti.filter(b => b.campagna === foto && !b.fallback && (!posizione || b.posizione === posizione))
    const visti = new Set<string>()
    const unici = suoi.filter(b => !visti.has(b.imageUrl) && (visti.add(b.imageUrl), true))
    return unici.map(b => ({ id: b.id, imageUrl: b.imageUrl, clickUrl: b.clickUrl, cliente: b.cliente, peso: 1 / unici.length }))
  }
  const v = { ...v0 }
  if (luogoIt && !inItalia(v) && v.country !== 'CH') Object.assign(v, { country: 'IT', region: '', cap: '', city: '', zona: null })
  // come visitatoreInZona (lib/comuni-ch.ts del gestionale): paese della connessione, poi comuni e localita' estere
  const inZona = (b: B) => {
    const z = b.zona
    if (!z || (!z.comuni.length && !z.paesi.length && !z.estero.length)) return true
    if (v.country && z.paesi.includes(v.country)) return true
    return (v.comuni || []).some(c => z.comuni.includes(c)) || (v.esteri || []).some(c => z.estero.includes(c))
  }
  const perIlVisitatore = (lista: B[]) => {
    let l = lista.filter(b => bannerVisibile(b.geo, v)).filter(b => bannerSuPagina(b.pagine, pagina)).filter(inZona)
    if (inItalia(v)) {
      const perItalia = (b: B) => (b.zona?.paesi || []).some(p => ['IT', 'SM', 'VA'].includes(p))
      const filtrati = bannerPerItalia(l.filter(b => !perItalia(b)), ist.oggi)
      l = [...l.filter(perItalia), ...filtrati]
    }
    return l
  }
  const banners = perIlVisitatore(tutti.filter(b => b.posizione === posizione))
  if (posizione === 'articolo_inline_2' && !banners.length) {
    const tuttiQui = perIlVisitatore(tutti)
    const primi = tuttiQui.filter(b => b.posizione === 'articolo_inline')
    if (ist.inline2 === 'uguale' && primi.length) return primi.map(b => ({ ...esce(b), ripeti: true }))
    const visti = new Set<string>()
    const pagati = tuttiQui.filter(b => !b.fallback)
    const pool = (pagati.length ? pagati : tuttiQui).filter(b => !visti.has(b.imageUrl) && (visti.add(b.imageUrl), true))
    return pool.map(b => ({ ...esce(b), peso: 1 / pool.length }))
  }
  const perPosizione = new Map<string, B[]>()
  for (const b of banners) { if (!perPosizione.has(b.posizione)) perPosizione.set(b.posizione, []); perPosizione.get(b.posizione)!.push(b) }
  // Riserva all'affiliazione (Yallo, Lebara): dove una campagna pagata riempie lo spazio, i banner di
  // riempimento prendono comunque ~9% dei caricamenti (QUOTA_AFFILIAZIONE), tolto alle pagate in
  // proporzione. STESSA logica dell'ad-server (route.ts, blocco scelti). Scelta di Cirano, 25.11.2026.
  const QUOTA_AFFILIAZIONE = 0.09
  const scelti = [...perPosizione.values()].flatMap((gruppo) => {
    const pagati = inVigore(gruppo)
    const fissi = pagati.filter(b => b.fisso)
    if (fissi.length) return fissi.map(b => ({ ...b, peso: 1 }))
    if (!pagati.length) return gruppo
    const riempimento = gruppo.filter(b => b.fallback)
    const pesoRiemp = riempimento.reduce((s, b) => s + b.peso, 0)
    if (pesoRiemp <= 0) return pagati
    const sommaPagate = pagati.reduce((s, b) => s + b.peso, 0)
    const libera = 1 - sommaPagate
    if (libera >= QUOTA_AFFILIAZIONE) {
      const k = Math.min(1, libera / pesoRiemp)
      return [...pagati, ...riempimento.map(b => ({ ...b, peso: b.peso * k }))]
    }
    const quota = Math.min(pesoRiemp, QUOTA_AFFILIAZIONE)
    const kR = quota / pesoRiemp
    const kP = sommaPagate > 0 ? (1 - quota) / sommaPagate : 1
    return [...pagati.map(b => ({ ...b, peso: b.peso * kP })), ...riempimento.map(b => ({ ...b, peso: b.peso * kR }))]
  })
  return scelti.map(esce)
}

function dallAdServer(posizione: string, pathname: string | null | undefined, foto: string | null): Promise<any[] | null> {
  return fetch(`${ADMIN}/api/pubblico/banner?action=getBanners&position=${encodeURIComponent(posizione)}${luogoBanner()}${posizioneBanner()}${paginaBanner(pathname)}${foto ? `&foto=${foto}` : ''}`)
    .then(r => (r.ok ? r.json() : null)).catch(() => null)
}

/** I banner di uno spazio per questa pagina, nella forma dell'ad-server ([{id,imageUrl,clickUrl,cliente,peso,pixel?,ripeti?}]). */
export async function bannerSpazio(posizione: string, pathname: string | null | undefined, foto: string | null = null): Promise<any[] | null> {
  if (eRobot()) return null
  try {
    if ((window as any).__ANT || new URLSearchParams(location.search).has('adserver')) return dallAdServer(posizione, pathname, foto)
    const ist = await istantanea()
    if (!ist) return dallAdServer(posizione, pathname, foto)
    if (foto) return scegliDaIstantanea(ist, posizione, '', { country: '', region: '', cap: '', city: '', zona: null }, false, foto)
    const v = await visitatoreIp()
    if (!v) return dallAdServer(posizione, pathname, foto)
    if (v.country === 'CH' && !v.zona) v.zona = CANTONE_ZONA[v.region] || null
    const pagina = decodeURIComponent(paginaBanner(pathname).slice('&pagina='.length))
    const luogoIt = document.documentElement.getAttribute('data-paese') === 'it'
    return scegliDaIstantanea(ist, posizione, pagina, v, luogoIt, null)
  } catch {
    return dallAdServer(posizione, pathname, foto)
  }
}
