// Pagine del sito per la pagina Ricerca (Cirano, 25.11.2026: cercando «lavora con noi» usciva una Maserati).
// Articoli, eventi e gallerie hanno i loro indici: qui ci sono tutte le altre pagine (istituzionali, servizi,
// rubriche, speciali, guide, artisti, concorsi aperti, calendari per citta', team, fotografi, pagine della Regia).
// Una voce: u = indirizzo, t = titolo, d = descrizione, g = gruppo (etichetta), k = parole cercabili.
// Le pagine fisse stanno in lib/ricerca-pagine-fisse.ts: una pagina nuova del sito si aggiunge li'.
import { HOME_HREF, LETTERE, NAV, type Lang } from '@/lib/i18n'
import { SERVIZI_BETA } from '@/lib/servizi-beta'
import { pagineNuove, scorciatoieScelte, specialiDi } from '@/lib/impostazioni'
import { articoliByAutore, autoriProfili } from '@/lib/content'
import { fotografi, fotografoPath } from '@/lib/fotografi'
import { descrizioneHub, eventiDelHub, hubPath, titoloHub, tuttiHub } from '@/lib/eventi-hub'
import { elencoArtisti, schedaArtista } from '@/lib/artista-evento'
import { artistiPathL } from '@/lib/eventi-i18n'
import { eAttivo, tuttiConcorsi } from '@/lib/concorsi'
import { concorsoInLingua } from '@/lib/concorsi-lingua'
import { percorsoConc } from '@/components/concorsi/lingua'
import { GASTRONOMIA } from '@/components/rubrica/testi'
import { DISPONIBILI, ELENCHI, TITOLO_CITTA, idLocaleDi } from '@/lib/guida-citta'
import { FISSE, type Gruppo } from '@/lib/ricerca-pagine-fisse'

export type PaginaRicerca = { u: string; t: string; d: string; g: Gruppo; k: string }

const LINGUE: Lang[] = ['it', 'de', 'fr', 'en']
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const tagliata = (s: string) => {
  const x = s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  return x.length > 150 ? `${x.slice(0, 150).replace(/\s+\S*$/, '')}…` : x
}

const DESCR: Record<Lang, {
  rubrica: (n: string) => string; guida: string; guidaT: string; artista: string; concorso: string; persona: string; fotografo: string
  parole: Record<'guida' | 'artista' | 'persona' | 'foto' | 'concorso' | 'rubrica', string>
}> = {
  it: {
    rubrica: n => `Tutte le notizie della rubrica ${n}.`, guidaT: 'tuttoItalia in tavola: guida ai ristoranti italiani in Svizzera', guida: 'Ristoranti italiani e pizzerie dal più vicino al più lontano.',
    artista: 'Date del tour, articoli e foto.', concorso: 'Concorso aperto: partecipa gratis.', persona: 'Gli articoli pubblicati su TuttoItalia.', fotografo: 'Le gallerie fotografiche pubblicate su TuttoItalia.',
    parole: { guida: 'guida ristorante ristoranti pizzeria pizzerie locali mangiare cena', artista: 'artista tour date concerti', persona: 'team redazione autore giornalista collaboratore', foto: 'fotografo fotografa fotografi foto', concorso: 'concorso concorsi vinci biglietti', rubrica: 'rubrica notizie' },
  },
  de: {
    rubrica: n => `Alle Artikel der Rubrik ${n}.`, guidaT: 'tuttoItalia in tavola: Guide zu italienischen Restaurants in der Schweiz', guida: 'Italienische Restaurants und Pizzerien nach Entfernung.',
    artista: 'Tourdaten, Artikel und Fotos.', concorso: 'Offener Wettbewerb: gratis mitmachen.', persona: 'Die Artikel auf TuttoItalia.', fotografo: 'Die Fotogalerien auf TuttoItalia.',
    parole: { guida: 'guide restaurant restaurants pizzeria pizzerien lokale essen', artista: 'kunstler tour daten konzerte', persona: 'team redaktion autor journalist mitarbeiter', foto: 'fotograf fotografin fotos', concorso: 'wettbewerb wettbewerbe tickets gewinnen', rubrica: 'rubrik nachrichten' },
  },
  fr: {
    rubrica: n => `Tous les articles de la rubrique ${n}.`, guidaT: 'tuttoItalia in tavola : guide des restaurants italiens en Suisse', guida: 'Restaurants italiens et pizzerias, du plus proche au plus éloigné.',
    artista: 'Dates de la tournée, articles et photos.', concorso: 'Concours ouvert : participation gratuite.', persona: 'Les articles publiés sur TuttoItalia.', fotografo: 'Les galeries photos publiées sur TuttoItalia.',
    parole: { guida: 'guide restaurant restaurants pizzeria pizzerias manger', artista: 'artiste tournee tour dates concerts', persona: 'equipe redaction auteur journaliste collaborateur', foto: 'photographe photographes photos', concorso: 'concours gagner billets', rubrica: 'rubrique actualites' },
  },
  en: {
    rubrica: n => `All stories in the ${n} section.`, guidaT: 'tuttoItalia in tavola: guide to Italian restaurants in Switzerland', guida: 'Italian restaurants and pizzerias sorted by distance.',
    artista: 'Tour dates, articles and photos.', concorso: 'Open contest: enter for free.', persona: 'Stories published on TuttoItalia.', fotografo: 'Photo galleries published on TuttoItalia.',
    parole: { guida: 'guide restaurant restaurants pizzeria pizzerias places eat dinner', artista: 'artist tour dates concerts', persona: 'team newsroom author journalist contributor', foto: 'photographer photographers photos', concorso: 'contest contests win tickets', rubrica: 'section news' },
  },
}

/** Una fonte che non si legge (file del gestionale mancante) non deve bloccare le altre. */
const prova = (f: () => void) => { try { f() } catch (e) { console.warn('ricerca-pagine:', (e as Error).message) } }

export function pagineRicerca(lang: Lang): PaginaRicerca[] {
  const home = HOME_HREF[lang], T = DESCR[lang]
  const out: PaginaRicerca[] = []
  const visti = new Set<string>()
  const metti = (g: Gruppo, u: string, t: string, d: string, parole = '') => {
    if (!t || !u || visti.has(u)) return
    visti.add(u)
    out.push({ u, t, d: tagliata(d), g, k: norm(`${t} ${parole}`) })
  }

  // Servizi Beta: nome della Regia del sito, se cambiato; quelli nascosti li' non escono nemmeno qui
  const scelte = new Map((scorciatoieScelte(lang) ?? []).map(v => [v.id, v]))
  for (const f of FISSE) {
    const x = f[lang]
    if (!x) continue
    const u = typeof f.p !== 'string' ? f.p[lang] : /^(\/|https?:)/.test(f.p) ? f.p : `${home}${f.p}`
    const id = typeof f.p === 'string' ? f.p.split('/')[0] : ''
    const beta = SERVIZI_BETA.some(s => s.id === id) ? scelte.get(id) : undefined
    if (beta?.visibile === false) continue
    const nome = f.p === id ? beta?.label?.trim() : ''
    if (nome) metti(f.g, u, nome, x[1], `${x[0]} ${x[2]}`)
    else metti(f.g, u, x[0], x[1], x[2])
  }
  for (const r of NAV[lang]) metti(r.href?.startsWith('/speciale/') ? 'speciale' : 'rubrica', r.href ?? `/rubrica/${r.slug}`, r.label, T.rubrica(r.label), T.parole.rubrica)
  metti('rubrica', `/rubrica/${LETTERE[lang].slug}`, LETTERE[lang].voce, LETTERE[lang].intro, 'lettere dei lettori lettera leserbriefe courrier des lecteurs readers letters')
  for (const s of specialiDi(lang)) metti('speciale', `/speciale/${s.slug}`, s.titolo, s.sottotitolo || '', `speciale special ${s.tag}`)
  for (const p of pagineNuove()) {
    const testo = (p.testo?.[lang] || p.testo?.it || '').replace(/^##\s*/gm, '')
    metti('pagina', `${home}pagina/${p.slug}`, p.titolo[lang] || p.titolo.it || '', testo, `${p.slug} ${testo.slice(0, 1500)}`)
  }

  const gast = GASTRONOMIA[LINGUE.indexOf(lang)]
  metti('guida', `/rubrica/${gast}/guida`, T.guidaT, T.guida, T.parole.guida)
  for (const c of DISPONIBILI) metti('guida', `/rubrica/${gast}/guida/${c.k}`, TITOLO_CITTA[lang](c.a[lang]), T.guida, `${T.parole.guida} ${c.nome[lang]} ${c.nome.it}`)
  // Ogni locale della guida, anche quelli iscritti dal gestionale (Cirano, 11.12.2026: cercando «Sattler» deve uscire il locale)
  for (const c of DISPONIBILI) for (const tipo of ['ristoranti', 'pizzerie'] as const) for (const l of ELENCHI[c.k]?.[tipo] || []) {
    const dove = [l.indirizzo, [l.cap, l.localita].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    const nota = (lang === 'it' ? l.nota : l.note?.[lang]) || ''
    metti('guida', `/rubrica/${gast}/guida/${c.k}#${idLocaleDi(tipo, l.nome, l.localita)}`, l.nome, [dove, nota].filter(Boolean).join(' · '),
      `${l.localita} ${l.indirizzo} ${c.nome[lang]} ${c.nome.it} ${tipo === 'pizzerie' ? 'pizzeria pizza' : 'ristorante restaurant'}`)
  }

  prova(() => tuttiConcorsi().filter(c => eAttivo(c)).forEach(c0 => {
    const c = concorsoInLingua(c0, lang)
    metti('concorso', percorsoConc(lang, c.slug), c.titolo, c.sottotitolo || T.concorso, T.parole.concorso)
  }))
  // come in app/sitemap.ts: fuori gli artisti senza date, articoli ne' eventi passati
  prova(() => elencoArtisti().forEach(a => {
    const s = schedaArtista(a.slug, { maxArticoli: 0, maxGallerie: 0 })
    if (s && (s.date.length > 0 || s.articoliTotale > 0 || s.passati.length > 0)) metti('artista', artistiPathL(lang, `/${a.slug}`), a.nome, T.artista, T.parole.artista)
  }))
  prova(() => tuttiHub().filter(h => eventiDelHub(h).length > 0)
    .forEach(h => metti('calendario', hubPath(h, lang), titoloHub(h, lang), descrizioneHub(h, lang), `${h.nome} eventi events`)))
  prova(() => autoriProfili().filter(a => articoliByAutore(a.slug).length > 0)
    .forEach(a => metti('persona', `${home}team/${a.slug}`, a.nome, a.bio?.[lang] || a.bio?.it || T.persona, T.parole.persona)))
  prova(() => fotografi().forEach(f => metti('persona', fotografoPath(f.slug, lang), f.nome, T.fotografo, T.parole.foto)))
  return out
}

export function rispostaPagine(lang: Lang) {
  return new Response(JSON.stringify(pagineRicerca(lang)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
}
