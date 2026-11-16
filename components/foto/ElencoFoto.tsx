'use client'

import '@/lib/primo-del-mese'
import { useEffect, useMemo, useState } from 'react'
import { imgW } from '@/lib/img'
import type { VoceFoto } from '@/lib/foto'
import { galleriaVera } from '@/lib/foto-regole'
import { FUOCO_BASE } from '@/lib/fuoco'

// Elenco delle gallerie a provini (simulazione approvata da Cirano il 22.10.2026): miniature quadrate
// fitte, raggruppate per anno, 2 colonne sul telefono e fino a 6 sul computer. Ogni galleria e' un
// "album": due fogli dietro la copertina, badge verde con la macchina fotografica e il numero di foto.
// Cercando, sotto le gallerie escono anche gli ARTICOLI (righe con l'etichetta rossa "Articolo"),
// presi da /foto-articoli-<lingua>.json, scaricato solo alla prima ricerca.
// Anno e ricerca restano nell'indirizzo (?anno=2026&q=...). Una ricerca non finisce mai a zero per
// colpa dell'anno scelto prima: se in quell'anno non c'e' nulla si mostrano tutti gli anni.
// Variante C «Archivio» (Cirano, 02.11.2026): senza ricerca le gallerie vere (10 foto o piu', oppure con la
// spunta nel gestionale) escono un anno alla volta, con l'anno grande a sinistra, tre foto per galleria e
// il numero delle foto in verde. «Mostra tutte le foto» (?tutte=1) aggiunge le piccole in un elenco sotto
// ogni anno. Ricerca stretta con gli anni accanto sulla stessa riga.
// Proposta C «per anni» (Cirano, 03.11.2026, al posto dell'Archivio): ogni anno ha una testata (anno, quante
// gallerie, «Vedi tutte ›») e sotto una griglia di copertine 16:10 con il numero di foto in rosso, titolo e data.
// Le gallerie scelte «Mai» nel gestionale (/admin/sito/gallerie/sul-sito) non arrivano qui: le toglie lib/foto.ts.
export type TestiElenco = {
  cerca: string; cercaLabel: string; tutti: string; una: string; molte: string
  nessuna: string; nessunaSub: string; altre: string; foto: string; filtroAnno: string; locale: string; indietro: string
  gallerie: string; articoli: string; articolo: string; conGalleria: string; altriArticoli: string
  fuoriAnno: string; togliAnno: string; cancella: string
  tutteFoto: string; altreFoto: string; apri: string; nascoste: string
  /** «Vedi tutte ›» accanto all'anno: apre l'anno intero */
  vediTutte: string
}

type ArtFoto = { s: string; t: string; c: string; d: string; i: string; g?: number; k: string }

const PASSO = 30
// senza anno scelto ogni anno mostra le prime 8 gallerie (due righe sul computer), «Vedi tutte» apre il resto
const PER_ANNO = 8
const PASSO_ART = 12
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
const normK = (s: string) => norm(s).replace(/[^a-z0-9]+/g, ' ')
const VERDE = 'text-[#0b7a3b] dark:text-[#4fc07d]'

const Cam = ({ c = 'w-[15px] h-[15px]' }: { c?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="6" width="18" height="14" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></svg>
)
const Doc = ({ c = 'w-[13px] h-[13px]' }: { c?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 4h11l3 3v13H5z" /><path d="M8 10h8M8 14h8M8 18h5" /></svg>
)
const bottoneAltre = 'rounded-full border-2 border-ink bg-card text-ink font-barlow font-bold text-[18px] px-7 py-2.5 hover:border-primary hover:text-primary'
const griglia = 'grid grid-cols-2 min-[520px]:grid-cols-3 md:grid-cols-4 min-[1080px]:grid-cols-6 gap-x-2.5 gap-y-4 min-[1080px]:gap-x-3 min-[1080px]:gap-y-5'

export default function ElencoFoto({ voci, anni, t, lang }: { voci: VoceFoto[]; anni: string[]; t: TestiElenco; lang: string }) {
  const [q, setQ] = useState('')
  const [anno, setAnno] = useState('')
  const [tutte, setTutte] = useState(false)
  const [quante, setQuante] = useState(PASSO)
  const [quantiArt, setQuantiArt] = useState(PASSO_ART)
  const [articoli, setArticoli] = useState<ArtFoto[] | null>(null)

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search)
      setQ(p.get('q') || '')
      const a = p.get('anno') || ''
      if (anni.includes(a)) setAnno(a)
      setTutte(p.get('tutte') === '1')
    } catch { /* */ }
  }, [anni])
  useEffect(() => {
    const u = new URL(window.location.href)
    if (q.trim()) u.searchParams.set('q', q.trim()); else u.searchParams.delete('q')
    if (anno) u.searchParams.set('anno', anno); else u.searchParams.delete('anno')
    if (tutte) u.searchParams.set('tutte', '1'); else u.searchParams.delete('tutte')
    window.history.replaceState(null, '', u.toString())
    setQuante(PASSO); setQuantiArt(PASSO_ART)
  }, [q, anno, tutte])
  // gli articoli si scaricano solo quando si cerca qualcosa
  const cercando = !!q.trim()
  useEffect(() => {
    if (!cercando || articoli) return
    let vivo = true
    fetch(`/foto-articoli-${lang}.json`).then(r => r.json()).then((d: ArtFoto[]) => { if (vivo) setArticoli(Array.isArray(d) ? d : []) }).catch(() => { if (vivo) setArticoli([]) })
    return () => { vivo = false }
  }, [cercando, articoli, lang])

  const parole = useMemo(() => normK(q).split(' ').filter(Boolean), [q])
  const trovate = useMemo(() => {
    if (!parole.length) return voci
    return voci.filter(v => {
      const testo = normK(`${v.titolo} ${v.categoria || ''} ${v.anno || ''} ${v.citta.join(' ')} ${v.tag.map(x => x.name).join(' ')} ${v.parole}`)
      return parole.every(p => testo.includes(p))
    })
  }, [voci, parole])
  // senza ricerca e senza «Mostra tutte le foto» restano le gallerie vere
  const scelte = useMemo(() => (parole.length || tutte ? trovate : trovate.filter(galleriaVera)), [trovate, parole, tutte])
  const nascoste = useMemo(() => (anno ? trovate.filter(v => v.anno === anno) : trovate).filter(v => !galleriaVera(v)).length, [trovate, anno])
  const nellAnno = anno ? scelte.filter(v => v.anno === anno) : scelte
  const fuoriAnno = !!anno && parole.length > 0 && nellAnno.length === 0 && scelte.length > 0
  const lista = fuoriAnno ? scelte : nellAnno
  const art = useMemo(() => (parole.length && articoli ? articoli.filter(a => parole.every(p => a.k.includes(p))) : []), [articoli, parole])
  const artVisti = anno && !fuoriAnno ? art.filter(a => a.d.startsWith(anno)) : art

  // senza ricerca: provini raggruppati per anno
  const perAnno = useMemo(() => {
    const m = new Map<string, VoceFoto[]>()
    for (const v of lista) { const k = v.anno || '…'; const l = m.get(k) || []; l.push(v); m.set(k, l) }
    return [...m]
  }, [lista])
  function apriAnno(a: string) {
    setAnno(a)
    document.getElementById('elenco-foto')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function tornaIndietro() {
    setQ(''); setAnno(''); setTutte(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const fotoTrovate = lista.reduce((s, v) => s + v.numero, 0)
  const fmt = (x: number) => x.toLocaleString(t.locale)
  const dataB = (d: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString(t.locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '')
  const quanteG = (n: number) => (n === 1 ? t.una : t.molte.replace('{n}', fmt(n)))

  const chip = (attivo: boolean) => `shrink-0 rounded-full border-2 px-3.5 py-1.5 font-barlow font-semibold text-[16px] leading-tight tracking-[.02em] transition-colors ${attivo ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`

  const provino = (v: VoceFoto, i: number) => (
    <li key={v.chiave} className="min-w-0">
      <a href={v.href} className="foto-provino group block" title={v.titolo}>
        <div className="foto-pila">
          <div className="foto-cop">
            {v.copertina && /* eslint-disable-next-line @next/next/no-img-element */
              <img src={imgW(v.copertina, 480)} srcSet={`${imgW(v.copertina, 320)} 320w, ${imgW(v.copertina, 480)} 480w, ${imgW(v.copertina, 640)} 640w`}
                sizes="(min-width:1080px) 210px, (min-width:768px) 25vw, (min-width:520px) 33vw, 50vw"
                alt={[v.titolo, v.citta.join(', '), v.anno].filter(Boolean).join(', ')}
                loading={i < 12 ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: v.fuoco || FUOCO_BASE }} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.05]" />}
          </div>
          <span className="foto-badge"><Cam />{fmt(v.numero)}<span className="sr-only"> {t.foto}</span></span>
          {v.extra?.length > 0 && (
            <span className="foto-mini" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.extra.map(u => <img key={u} src={imgW(u, 120)} alt="" loading="lazy" decoding="async" />)}
            </span>
          )}
        </div>
        <h3 className="font-barlow font-semibold text-ink text-[17px] leading-[1.13] mt-2 line-clamp-2 group-hover:text-primary [text-wrap:balance]">{v.titolo}</h3>
        <p className="font-sans text-[13px] text-meta mt-0.5 truncate">{[v.citta[0], dataB(v.data)].filter(Boolean).join(' · ')}</p>
      </a>
    </li>
  )

  const img = (u: string, w: number, cls: string, alt = '', presto = false, fuoco?: string) => (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={imgW(u, w)} srcSet={`${imgW(u, Math.round(w / 2))} ${Math.round(w / 2)}w, ${imgW(u, w)} ${w}w`} sizes={`${Math.round(w / 2)}px`}
      alt={alt} loading={presto ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: fuoco || FUOCO_BASE }} className={cls} />
  )
  // una galleria nella griglia dell'anno: copertina 16:10, numero di foto in rosso, titolo, citta' e data
  const copertina = (v: VoceFoto, i: number) => (
    <li key={v.chiave} className="min-w-0">
      <a href={v.href} className="group block">
        <div className="relative aspect-[16/10] overflow-hidden rounded bg-line">
          {v.copertina && img(v.copertina, 640, 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]', [v.titolo, v.citta.join(', '), v.anno].filter(Boolean).join(', '), i < 4, v.fuoco)}
          <span className="absolute left-2.5 top-2.5 rounded-[3px] bg-[#c30d0d] px-2 py-[5px] font-barlow font-bold text-[14px] leading-none tracking-[.06em] uppercase text-white tabular-nums">{fmt(v.numero)} {t.foto}</span>
        </div>
        <h3 className="font-barlow font-bold text-ink text-[19px] leading-[1.15] mt-2.5 line-clamp-3 [text-wrap:balance] group-hover:text-primary">{v.titolo}</h3>
        <p className="font-sans text-[13px] text-meta mt-1 truncate">{[v.citta[0], dataB(v.data)].filter(Boolean).join(' · ')}</p>
      </a>
    </li>
  )

  return (
    <>
      <div className="sticky top-[var(--hdr-h,64px)] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-page/95 backdrop-blur border-b border-line">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
        <label className="relative block sm:w-[300px] sm:shrink-0">
          <span className="sr-only">{t.cercaLabel}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0b7a3b]" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.cerca} enterKeyHint="search" autoComplete="off"
            className="w-full rounded-full border-2 border-line bg-white dark:bg-card pl-11 pr-11 py-2 font-sans text-[16px] sm:text-[17px] text-[#131313] dark:text-ink placeholder:text-[#62666d] dark:placeholder:text-meta focus:outline-none focus:border-[#0b7a3b] [&::-webkit-search-cancel-button]:hidden" />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label={t.cancella}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#e6e6e6] dark:bg-line text-[#131313] dark:text-ink text-[22px] leading-none grid place-items-center">×</button>
          )}
        </label>
        {anni.length > 1 && (
          <div role="group" aria-label={t.filtroAnno} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-1 sm:min-w-0">
            <button type="button" onClick={() => setAnno('')} aria-pressed={!anno} className={chip(!anno)}>{t.tutti}</button>
            {anni.map(a => <button key={a} type="button" onClick={() => setAnno(anno === a ? '' : a)} aria-pressed={anno === a} className={chip(anno === a)}>{a}</button>)}
          </div>
        )}
        <button type="button" role="switch" aria-checked={tutte} onClick={() => setTutte(x => !x)}
          className="self-start sm:self-auto shrink-0 inline-flex items-center gap-2 font-barlow font-semibold text-[16px] text-ink whitespace-nowrap">
          <span aria-hidden className={`relative w-[38px] h-[22px] rounded-full transition-colors ${tutte ? 'bg-[#0b7a3b]' : 'bg-line'}`}>
            <span className={`absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-white shadow transition-transform ${tutte ? 'translate-x-4' : ''}`} />
          </span>
          {t.tutteFoto}
        </button>
        </div>
      </div>

      {(cercando || anno || tutte) && (
        <button type="button" onClick={tornaIndietro}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-ink text-ink font-sans font-semibold text-[14px] px-4 py-2 hover:border-primary hover:text-primary">
          <span aria-hidden>‹</span> {t.indietro}
        </button>
      )}
      {fuoriAnno && (
        <p className="font-sans text-[15px] text-corpo mt-4">
          {t.fuoriAnno.replace('{anno}', anno)}{' '}
          <button type="button" onClick={() => setAnno('')} className={`font-semibold underline underline-offset-2 ${VERDE}`}>{t.togliAnno.replace('{anno}', anno)}</button>
        </p>
      )}

      {!cercando ? (
        <>
          {/* via il conteggio «150 gallerie · 2984 foto» e la riga sopra il primo anno (Cirano, 03.11.2026) */}
          <div id="elenco-foto" className="scroll-mt-[calc(var(--hdr-h,64px)+80px)]" />
          {perAnno.map(([a, l], gi) => {
            const viste = anno ? l.slice(0, quante) : l.slice(0, PER_ANNO)
            return (
              <section key={a} aria-labelledby={`anno-${a}`} className={gi === 0 ? 'mt-6' : 'mt-8 pt-3 border-t-[1.5px] border-ink'}>
                <div className="flex items-baseline gap-3">
                  <h2 id={`anno-${a}`} className="font-barlow font-bold text-ink text-[32px] sm:text-[36px] leading-none tabular-nums">{a}</h2>
                  <span className="font-barlow font-semibold uppercase tracking-[.07em] text-[14px] text-meta">{quanteG(l.length)}</span>
                  {!anno && l.length > viste.length && (
                    <button type="button" onClick={() => apriAnno(a)} className="ml-auto font-barlow font-bold text-[17px] text-primary hover:underline underline-offset-2 whitespace-nowrap">{t.vediTutte} ›</button>
                  )}
                </div>
                <ul className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 min-[1080px]:grid-cols-4 gap-x-4 gap-y-6 mt-4">
                  {viste.map((v, i) => copertina(v, gi === 0 ? i : 99))}
                </ul>
              </section>
            )
          })}
          {anno && lista.length > quante && (
            <div className="text-center mt-10"><button type="button" onClick={() => setQuante(x => x + PASSO)} className={bottoneAltre}>{t.altre}</button></div>
          )}
          {!tutte && nascoste > 0 && (!anno || lista.length <= quante) && (
            <p className="font-sans text-[15px] text-corpo text-center mt-10">
              {t.nascoste.replace('{n}', fmt(nascoste))}{' '}
              <button type="button" onClick={() => setTutte(true)} className={`font-semibold underline underline-offset-2 ${VERDE}`}>{t.tutteFoto}</button>
            </p>
          )}
        </>
      ) : (
        <>
          <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-6 mb-3 font-barlow font-bold text-ink text-[24px] leading-none">
            <span className="w-[34px] h-[34px] rounded-lg grid place-items-center bg-[#e3f1e8] text-[#0b7a3b] dark:bg-[rgb(84_205_150/.12)] dark:text-[rgb(var(--ev-verde-testo))]"><Cam c="w-[19px] h-[19px]" /></span>
            {t.gallerie}
            <span className="font-semibold text-meta text-[16px]" aria-live="polite">{fmt(lista.length)} · {fmt(fotoTrovate)} {t.foto}</span>
          </h2>
          {lista.length === 0 ? (
            <div className="rounded-2xl border border-line bg-card px-5 py-7 text-center">
              <p className="font-cooper font-semibold text-ink text-[19px]">{t.nessuna}</p>
              <p className="font-sans text-corpo text-[15px] mt-1.5">{t.nessunaSub}</p>
            </div>
          ) : (
            <ul className={griglia}>{lista.slice(0, quante).map((v, i) => provino(v, i))}</ul>
          )}
          {lista.length > quante && (
            <div className="text-center mt-8"><button type="button" onClick={() => setQuante(x => x + PASSO)} className={bottoneAltre}>{t.altre}</button></div>
          )}

          {artVisti.length > 0 && (
            <>
              <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-10 mb-3 font-barlow font-bold text-ink text-[24px] leading-none">
                <span className="w-[34px] h-[34px] rounded-lg grid place-items-center bg-[#fbe6e9] text-[#c30d0d] dark:bg-primary/15 dark:text-primary"><Doc c="w-[19px] h-[19px]" /></span>
                {t.articoli}
                <span className="font-semibold text-meta text-[16px]">{fmt(artVisti.length)}</span>
              </h2>
              <ul className="grid gap-2.5 md:grid-cols-2">
                {artVisti.slice(0, quantiArt).map(a => (
                  <li key={a.s} className="min-w-0">
                    <a href={`/news/${a.s}`} className="group grid grid-cols-[112px_minmax(0,1fr)] gap-3.5 items-start rounded-xl border border-line bg-card p-2.5 hover:border-ink">
                      {a.i ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgW(a.i, 320)} alt="" loading="lazy" decoding="async" className="w-[112px] aspect-[3/2] object-cover rounded-md" />
                        : <span className="w-[112px] aspect-[3/2] rounded-md bg-line" />}
                      <span className="min-w-0 block">
                        <span className="inline-flex items-center gap-1.5 font-barlow font-bold text-[13px] tracking-[.08em] uppercase text-primary"><Doc />{t.articolo}{a.c ? ` · ${a.c}` : ''}</span>
                        <span className="block font-cooper font-semibold text-ink text-[16px] leading-[1.25] mt-0.5 line-clamp-2 group-hover:text-primary">{a.t}</span>
                        <span className="block font-sans text-[13px] text-meta mt-1">{dataB(a.d)}</span>
                        {a.g ? <span className={`inline-flex items-center gap-1 font-sans font-semibold text-[13px] mt-1 ${VERDE}`}><Cam c="w-[14px] h-[14px]" />{t.conGalleria.replace('{n}', fmt(a.g))}</span> : null}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {artVisti.length > quantiArt && (
                <div className="text-center mt-6"><button type="button" onClick={() => setQuantiArt(x => x + PASSO_ART)} className={bottoneAltre}>{t.altriArticoli}</button></div>
              )}
            </>
          )}
        </>
      )}
    </>
  )
}
