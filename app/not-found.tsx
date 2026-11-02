'use client'

import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import { useEffect, useMemo, useState } from 'react'
import { NAV, HOME_HREF, langFromPath, type Lang } from '@/lib/i18n'
import { imgW } from '@/lib/img'

// Pagina 404 «da giornale» (simulazione approvata da Cirano il 22.10.2026,
// https://claude.ai/artifact/D4MDJ3wAbG8GhhKevqmqnF): titolo editoriale, l'indirizzo cercato,
// ricerca con risultati mentre si scrive, «Forse cercavi» (le parole dell'indirizzo sbagliato
// confrontate con slug e titoli degli articoli), ultime notizie e rubriche.
// Client component: l'export statico genera UN solo 404.html, quindi lingua, indirizzo e
// suggerimenti si calcolano nel browser. Dati: /indice-404.json (scripts/build-search-index.mjs),
// scaricato solo qui.

type Voce = { s: string; t: string; c: string; d: string; l: Lang; i: string }

const T: Record<Lang, {
  eti: string; titolo: string; sotto: string; cerca: string; cercaLabel: string; bottone: string
  home: string; ultime: string; eventi: string; foto: string; indirizzo: string; ritaglio: string
  forse: string; leggi: string; trovato: string; altri: string; ultimeH: string; tutte: string
  rubriche: string; segnala: string; locale: string
}> = {
  it: { eti: 'Errore 404', titolo: 'Questa pagina non è più in edicola.', sotto: 'L’indirizzo che hai aperto non esiste più o è stato spostato. Le notizie però sono tutte qui: cerca quella che ti serve o riparti dalla prima pagina.', cerca: 'Cerca articoli, eventi, artisti…', cercaLabel: 'Cerca nel sito', bottone: 'Cerca', home: 'Torna alla prima pagina', ultime: 'Ultime news', eventi: 'Eventi', foto: 'Foto', indirizzo: 'Indirizzo cercato', ritaglio: 'Non c’è più, ma qui sotto trovi le notizie giuste.', forse: 'Forse cercavi', leggi: 'Leggi l’articolo', trovato: 'Trovato dalle parole dell’indirizzo che hai aperto', altri: 'Altri articoli simili', ultimeH: 'Le ultime notizie', tutte: 'Tutte le ultime news', rubriche: 'Oppure sfoglia una rubrica', segnala: 'Sei arrivato qui da un link nostro? Segnalacelo a', locale: 'it-CH' },
  de: { eti: 'Fehler 404', titolo: 'Diese Seite ist nicht mehr am Kiosk.', sotto: 'Die aufgerufene Adresse gibt es nicht mehr oder sie wurde verschoben. Die Artikel sind aber alle hier: Suche den gewünschten oder starte auf der Titelseite neu.', cerca: 'Artikel, Events, Künstler suchen…', cercaLabel: 'Auf der Seite suchen', bottone: 'Suchen', home: 'Zur Titelseite', ultime: 'Neueste News', eventi: 'Events', foto: 'Fotos', indirizzo: 'Gesuchte Adresse', ritaglio: 'Gibt es nicht mehr, aber unten findest du die passenden Artikel.', forse: 'Vielleicht gesucht', leggi: 'Artikel lesen', trovato: 'Gefunden über die Wörter der aufgerufenen Adresse', altri: 'Ähnliche Artikel', ultimeH: 'Die neuesten Artikel', tutte: 'Alle neuesten News', rubriche: 'Oder stöbere in einer Rubrik', segnala: 'Bist du über einen Link von uns hierhergekommen? Melde es uns an', locale: 'de-CH' },
  fr: { eti: 'Erreur 404', titolo: 'Cette page n’est plus en kiosque.', sotto: 'L’adresse ouverte n’existe plus ou a été déplacée. Mais tous les articles sont ici : cherchez celui qu’il vous faut ou repartez de la une.', cerca: 'Rechercher articles, événements, artistes…', cercaLabel: 'Rechercher sur le site', bottone: 'Rechercher', home: 'Retour à la une', ultime: 'Dernières nouvelles', eventi: 'Événements', foto: 'Photos', indirizzo: 'Adresse recherchée', ritaglio: 'Elle n’existe plus, mais vous trouverez les bons articles ci-dessous.', forse: 'Vous cherchiez peut-être', leggi: 'Lire l’article', trovato: 'Trouvé grâce aux mots de l’adresse ouverte', altri: 'Articles similaires', ultimeH: 'Les derniers articles', tutte: 'Toutes les dernières nouvelles', rubriche: 'Ou parcourez une rubrique', segnala: 'Arrivé ici par un de nos liens ? Signalez-le à', locale: 'fr-CH' },
  en: { eti: 'Error 404', titolo: 'This page is no longer on the newsstand.', sotto: 'The address you opened no longer exists or has moved. All our stories are still here: search for the one you need or start again from the front page.', cerca: 'Search articles, events, artists…', cercaLabel: 'Search the site', bottone: 'Search', home: 'Back to the front page', ultime: 'Latest news', eventi: 'Events', foto: 'Photos', indirizzo: 'Address requested', ritaglio: 'It’s gone, but you’ll find the right stories below.', forse: 'Were you looking for', leggi: 'Read the article', trovato: 'Found from the words in the address you opened', altri: 'Similar articles', ultimeH: 'The latest stories', tutte: 'All the latest news', rubriche: 'Or browse a section', segnala: 'Did one of our links bring you here? Let us know at', locale: 'en-GB' },
}
const VERDE = 'text-[#0a7343] dark:text-[rgb(var(--ev-verde))]'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
// parole utili dell'indirizzo: niente lingue, sezioni e parole vuote
const VUOTE = new Set(['de', 'fr', 'en', 'it', 'news', 'post', 'posts', 'cliente', 'clienti', 'rubrica', 'pagina', 'tags', 'tag', 'eventi', 'evento', 'foto', 'html', 'php', 'index', 'www', 'the', 'and', 'con', 'per', 'del', 'della', 'che', 'una', 'nel', 'les', 'des', 'und', 'der', 'die', 'das'])
function parole(path: string): string[] {
  let p = path
  try { p = decodeURIComponent(path) } catch { /* indirizzo malformato: si usa com'e' */ }
  return [...new Set(norm(p).split(/[^a-z0-9]+/).filter(x => x.length >= 3 && !VUOTE.has(x) && !/^\d+$/.test(x)))]
}

function punteggio(v: Voce, pz: string[]): number {
  const slug = norm(v.s), titolo = norm(v.t), compatto = titolo.replace(/[^a-z0-9]/g, '')
  let n = 0
  for (const p of pz) {
    if (slug.split('-').includes(p)) n += 3
    else if (slug.includes(p)) n += 2
    else if (p.length >= 6 && compatto.includes(p)) n += 3 // es. «neuecentrumgarage» dentro «Neue Centrum Garage»
    else if (titolo.includes(p)) n += 1
  }
  return n
}

export default function NotFound() {
  const [lang, setLang] = useState<Lang>('it')
  const [path, setPath] = useState('')
  const [voci, setVoci] = useState<Voce[]>([])
  const [q, setQ] = useState('')

  useEffect(() => {
    const p = window.location.pathname
    setLang(langFromPath(p)); setPath(`${window.location.host.replace(/^www\./, '')}${p}`)
    fetch('/indice-404.json').then(r => (r.ok ? r.json() : [])).then(d => setVoci(Array.isArray(d) ? d : [])).catch(() => {})
  }, [])

  const t = T[lang]
  const home = HOME_HREF[lang]
  const href = (v: Voce) => `/news/${v.s}`
  const dataL = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '')

  // Forse cercavi: articoli con piu' parole in comune con l'indirizzo, la lingua della pagina prima
  const suggeriti = useMemo(() => {
    const pz = parole(path.split('/').slice(1).join('/'))
    if (!pz.length || !voci.length) return []
    return voci.map(v => ({ v, n: punteggio(v, pz) + (v.l === lang ? 0.5 : 0) }))
      .filter(x => x.n >= 3).sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.v)
  }, [path, voci, lang])
  const ultime = useMemo(() => voci.filter(v => v.l === lang && v.i && !suggeriti.some(s => s.s === v.s)).slice(0, 3), [voci, lang, suggeriti])
  const risultati = useMemo(() => {
    const x = norm(q.trim())
    if (x.length < 2) return []
    return voci.filter(v => v.l === lang && norm(`${v.t} ${v.c}`).includes(x)).slice(0, 6)
  }, [q, voci, lang])
  const primo = suggeriti[0]

  return (
    <main className="container-tt pt-10 sm:pt-16 pb-16 sm:pb-24">
      <div className="max-w-[1180px] mx-auto">
        <section className="flex flex-wrap items-center gap-10 sm:gap-12">
          <div className="flex-[999_1_520px] min-w-0">
            <div aria-hidden className="sm:hidden font-barlow font-extrabold text-[110px] leading-[.9] tracking-[-0.04em] text-[#e2efe7] dark:text-[#1d3326]">404</div>
            <p className="inline-flex items-center gap-2.5 font-sans text-[12.5px] font-bold uppercase tracking-[.14em] text-primary">
              <span aria-hidden className="w-7 h-0.5 bg-primary" />{t.eti}
            </p>
            <h1 className="mt-4 font-cooper font-bold text-ink text-[36px] leading-[1.08] sm:text-[56px] sm:leading-[1.04] tracking-[-0.02em] max-w-[660px]">{t.titolo}</h1>
            <p className="mt-5 font-sans text-[16.5px] sm:text-[19px] leading-relaxed text-corpo max-w-[560px]">{t.sotto}</p>

            <form role="search" action={`${home}ricerca`} className="mt-7 sm:mt-8 max-w-[600px] flex items-center gap-2 rounded-full border-[1.5px] border-line bg-card pl-5 pr-1.5 py-1.5 shadow-[0_10px_30px_-18px_rgba(20,18,16,.35)] focus-within:border-ink">
              <label htmlFor="cerca-404" className="sr-only">{t.cercaLabel}</label>
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="flex-none text-meta"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input id="cerca-404" name="q" value={q} onChange={e => setQ(e.target.value)} placeholder={t.cerca} autoComplete="off"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none font-sans text-[16px] sm:text-[17px] text-ink placeholder:text-meta py-2" />
              <button type="submit" className="flex-none rounded-full bg-[#0a7343] hover:bg-[#075a34] text-white font-sans font-semibold text-[15px] px-5 sm:px-6 py-3 min-h-[44px]">{t.bottone}</button>
            </form>
            {risultati.length > 0 && (
              <ul className="mt-2.5 max-w-[600px] rounded-2xl border border-line bg-card p-1.5">
                {risultati.map(v => (
                  <li key={v.s}>
                    <Link href={href(v)} className="flex items-baseline gap-3 rounded-xl px-3.5 py-2.5 hover:bg-[rgb(var(--bg))]">
                      <span className="flex-none w-24 font-sans text-[11px] font-bold uppercase tracking-[.06em] text-primary truncate">{v.c}</span>
                      <span className="font-sans text-[15px] leading-snug text-ink">{v.t}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-sans text-[15px]">
              <Link href={home} className={`font-semibold ${VERDE} hover:underline`}>← {t.home}</Link>
              <Link href={`${home}ultime-news`} className="text-corpo hover:text-ink">{t.ultime}</Link>
              <Link href={`${home}eventi`} className="text-corpo hover:text-ink">{t.eventi}</Link>
              <Link href={`${home}foto`} className="text-corpo hover:text-ink">{t.foto}</Link>
            </div>
          </div>

          {/* il «ritaglio» con l'indirizzo cercato, sul 404 grande in verde chiaro (solo da computer) */}
          <div aria-hidden className="hidden sm:flex flex-[1_1_360px] min-w-0 justify-center">
            <div className="relative w-[380px] h-[330px]">
              <div className="absolute inset-0 flex items-center justify-center font-barlow font-extrabold text-[250px] leading-none tracking-[-0.04em] text-[#e2efe7] dark:text-[#1d3326]">404</div>
              {path && (
                <div className="absolute left-9 right-9 bottom-6 rounded-2xl border border-line bg-card px-5 py-4 shadow-[0_24px_50px_-28px_rgba(20,18,16,.45)] -rotate-2">
                  <div className="font-sans text-[11px] font-bold uppercase tracking-[.12em] text-meta">{t.indirizzo}</div>
                  <div className="mt-1.5 font-mono text-[14px] text-ink break-all">{path}</div>
                  <div className="mt-3 border-t border-dashed border-line" />
                  <div className="mt-2.5 font-sans text-[13px] text-corpo">{t.ritaglio}</div>
                </div>
              )}
            </div>
          </div>
        </section>

        {primo && (
          <section aria-label={t.forse} className="mt-14 sm:mt-16">
            <p className={`font-sans text-[12.5px] font-bold uppercase tracking-[.14em] ${VERDE}`}>{t.forse}</p>
            <Link href={href(primo)} className="group mt-3.5 flex flex-wrap items-center gap-5 sm:gap-6 rounded-[22px] border-[1.5px] border-[#bcd9c7] dark:border-[#2f5a40] bg-card p-3 sm:p-[18px] shadow-[0_18px_40px_-30px_rgba(10,115,67,.6)] hover:border-[#0a7343]">
              {primo.i
                ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgW(primo.i, 640)} alt="" className="w-full sm:w-[260px] h-[150px] sm:h-[160px] rounded-[14px] object-cover bg-line/50 flex-none" />
                : <span className="w-full sm:w-[260px] h-[150px] sm:h-[160px] rounded-[14px] bg-line/50 flex-none" />}
              <span className="flex-[1_1_320px] min-w-0">
                <span className="block font-sans text-[12px] font-bold uppercase tracking-[.08em] text-primary">{primo.c}{primo.d ? ` · ${dataL(primo.d)}` : ''}</span>
                <span className="block mt-2 font-cooper font-bold text-ink text-[21px] sm:text-[27px] leading-tight group-hover:underline decoration-line underline-offset-4">{primo.t}</span>
                <span className="mt-3.5 flex flex-wrap items-center gap-3.5">
                  <span className="inline-flex items-center rounded-full bg-[#0a7343] text-white font-sans font-semibold text-[15px] px-5 py-2.5">{t.leggi} →</span>
                  <span className="font-sans text-[13px] text-meta">{t.trovato}</span>
                </span>
              </span>
            </Link>
            {suggeriti.length > 1 && (
              <div className="mt-4">
                <p className="font-sans text-[13px] font-semibold text-meta">{t.altri}</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                  {suggeriti.slice(1).map(v => (
                    <li key={v.s}><Link href={href(v)} className="block rounded-xl border border-line bg-card px-4 py-3 font-sans text-[14.5px] leading-snug text-ink hover:border-ink">{v.t}</Link></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {ultime.length > 0 && (
          <section aria-label={t.ultimeH} className="mt-14 sm:mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[30px] tracking-[-0.01em]">{t.ultimeH}</h2>
              <Link href={`${home}ultime-news`} className={`font-sans text-[15px] font-semibold ${VERDE} hover:underline`}>{t.tutte} →</Link>
            </div>
            <div className="mt-5 grid gap-4 sm:gap-5 sm:grid-cols-3">
              {ultime.map(v => (
                <Link key={v.s} href={href(v)} className="group flex sm:block gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgW(v.i, 480)} alt="" loading="lazy" className="flex-none w-24 h-[72px] sm:w-full sm:h-auto sm:aspect-[16/10] rounded-[10px] sm:rounded-[14px] object-cover bg-line/50" />
                  <span className="min-w-0 block">
                    <span className="block sm:mt-3 font-sans text-[11px] sm:text-[12px] font-bold uppercase tracking-[.08em] text-primary">{v.c}</span>
                    <span className="block mt-1 sm:mt-1.5 font-cooper font-bold text-ink text-[15px] sm:text-[19px] leading-snug group-hover:underline decoration-line underline-offset-4">{v.t}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-label={t.rubriche} className="mt-14 sm:mt-16 rounded-[22px] border border-line bg-card p-5 sm:p-7">
          <h2 className="font-sans font-bold text-ink text-[16px] sm:text-[18px]">{t.rubriche}</h2>
          <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
            {NAV[lang].map(r => (
              <Link key={r.slug} href={r.href ?? `/rubrica/${r.slug}`} className="rounded-full border border-line bg-[rgb(var(--bg))] px-4 py-2.5 font-sans text-[14px] sm:text-[15px] font-semibold text-ink hover:border-ink">{r.label}</Link>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center font-sans text-[14px] text-meta">
          {t.segnala} <a href="mailto:info@tuttoitalia.ch" className={`${VERDE} underline underline-offset-2`}>info@tuttoitalia.ch</a>
        </p>
      </div>
    </main>
  )
}
