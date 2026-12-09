// Pagine argomento (/tags/<slug>): le due impaginazioni della prova a metà (lib/test-tag.ts),
// scelte da Cirano il 26.10.2026 dalla simulazione «Pagina tag, varianti compatte».
//  B: testata color sabbia con titolo, conteggio, introduzione e argomenti; il primo articolo
//     grande (foto larga, oppure riquadro scuro se non ha foto), gli altri in griglia.
//  C: titolo con «N articoli · aggiornato il …», argomenti su una riga che scorre, articoli
//     raggruppati per mese lungo una linea verticale, con miniature piccole.
// Stessi testi, stessi link e stessi dati strutturati nelle due varianti: cambia solo l'aspetto.
import '@/lib/primo-del-mese'
import { conZoom, fotoPosto, posizioneAutomatica } from '@/lib/foto-card'
import Link from '@/components/Link'
import { fmtData, type Articolo, type Lang } from '@/lib/content'
import { stileFotoNonIngrandita } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'

type Tag = { slug: string; name: string }
const rub = (a: Articolo) => (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
const fotoDi = (a: Articolo) => fotoPosto(a, 'tag')
const stileFoto = (a: Articolo, img: string) => conZoom(a, 'tag', stileFotoNonIngrandita(img === a.image ? a.focus_image : a.focus_thumb, { objectPosition: a.tag_pos || posizioneAutomatica(a, img, 617 / 350) }), undefined, img)

const T: Record<Lang, { argomento: string; articoli: (n: number) => string; aggiornato: string; collegati: string }> = {
  it: { argomento: 'Argomento', articoli: n => (n === 1 ? '1 articolo' : `${n} articoli`), aggiornato: 'aggiornato il', collegati: 'Argomenti collegati' },
  de: { argomento: 'Thema', articoli: n => (n === 1 ? '1 Artikel' : `${n} Artikel`), aggiornato: 'aktualisiert am', collegati: 'Verwandte Themen' },
  fr: { argomento: 'Sujet', articoli: n => (n === 1 ? '1 article' : `${n} articles`), aggiornato: 'mis à jour le', collegati: 'Sujets liés' },
  en: { argomento: 'Topic', articoli: n => (n === 1 ? '1 article' : `${n} articles`), aggiornato: 'updated on', collegati: 'Related topics' },
}
const LOC: Record<Lang, string> = { it: 'it-IT', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

function Meta({ a, chiaro }: { a: Articolo; chiaro?: boolean }) {
  const r = rub(a)
  return (
    <span className={`block font-sans text-[11.5px] sm:text-[12px] ${chiaro ? 'text-[#d9d3cc]' : 'text-meta'}`}>
      {r && <span className={`font-bold text-[10.5px] sm:text-[11px] tracking-[.1em] uppercase ${chiaro ? 'text-[#ff9aa8]' : 'text-primary'}`}>{r}</span>}
      {r && a.date ? '  ·  ' : ''}{fmtData(a.date, a.lang)}
    </span>
  )
}

// ===================== Variante B =====================

export function TestataB({ titolo, intro, k, lang, collegati }: { titolo: string; intro: string; k: number; lang: Lang; collegati: Tag[] }) {
  const t = T[lang]
  return (
    <div className="-mx-[var(--gutter,16px)] sm:mx-0 mt-0 sm:mt-6 bg-[#f5f1ea] dark:bg-card sm:rounded-2xl px-[18px] sm:px-7 pt-5 pb-5 sm:py-6">
      <div className="flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[.12em] text-[#0a7343]">
        <span>{t.argomento}</span><span className="w-1 h-1 rounded-full bg-[#0a7343]" aria-hidden /><span className="text-meta font-semibold">{t.articoli(k)}</span>
      </div>
      <h1 className="font-cooper font-bold text-ink text-[30px] leading-[1.06] sm:text-[40px] tracking-[-.02em] mt-1.5">{titolo}</h1>
      {intro && <p className="font-sans text-[15px] leading-[23px] text-corpo mt-2.5 max-w-[760px]">{intro}</p>}
      {collegati.length > 0 && (
        <nav aria-label={t.collegati} className="mt-3 flex flex-wrap gap-1.5">
          {collegati.map(c => (
            <Link key={c.slug} href={`/tags/${c.slug}`} className="font-sans text-[13px] font-medium leading-5 px-3 py-1.5 rounded-full bg-card border border-[#e2dbd1] dark:border-line text-corpo hover:border-primary hover:text-primary transition-colors">{c.name}</Link>
          ))}
        </nav>
      )}
    </div>
  )
}

export function ListaB({ arts, conApertura }: { arts: Articolo[]; conApertura: boolean }) {
  if (!arts.length) return null
  const [primo, ...altri] = conApertura ? arts : [null, ...arts]
  const fotoPrimo = primo ? fotoDi(primo) : null
  return (
    <div className="mt-5">
      {primo && (fotoPrimo ? (
        <Link href={`/news/${primo.slug}`} className="group block">
          <span className="block relative aspect-[16/9] overflow-hidden rounded-2xl bg-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...imgProps(fotoPrimo, '(min-width: 1024px) 760px, 100vw', [480, 640, 960, 1200])} alt={primo.title} loading="eager" fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={stileFoto(primo, fotoPrimo)} />
          </span>
          <span className="block mt-3"><Meta a={primo} /></span>
          <h2 className="font-cooper font-bold text-ink text-[21px] leading-[1.2] sm:text-[28px] mt-1.5 group-hover:text-primary transition-colors">{primo.title}</h2>
          {primo.subtitle && <p className="font-sans text-[15px] leading-[22px] text-corpo line-clamp-2 mt-1.5">{primo.subtitle}</p>}
        </Link>
      ) : (
        <Link href={`/news/${primo.slug}`} className="group block rounded-2xl bg-[#15110F] px-4 sm:px-6 py-4 sm:py-5">
          <Meta a={primo} chiaro />
          <h2 className="font-cooper font-bold text-white text-[21px] leading-[1.2] sm:text-[28px] mt-2 group-hover:underline underline-offset-4">{primo.title}</h2>
          {primo.subtitle && <p className="font-sans text-[14px] leading-[21px] text-[#d9d3cc] line-clamp-2 mt-2">{primo.subtitle}</p>}
        </Link>
      ))}
      {altri.length > 0 && (
        <div className={`grid grid-cols-2 md:grid-cols-3 gap-x-3.5 sm:gap-x-5 gap-y-6 ${primo ? 'mt-6' : ''}`}>
          {(altri as Articolo[]).map(a => {
            const img = fotoDi(a)
            return (
              <Link key={a.id} href={`/news/${a.slug}`} className="group flex flex-col min-w-0">
                <span className="block relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...imgProps(img, '(min-width: 768px) 260px, 50vw', [320, 480, 640, 800])} alt={a.title} loading="lazy" decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" style={stileFoto(a, img)} />
                  )}
                </span>
                <span className="block mt-2.5"><Meta a={a} /></span>
                <h3 className="font-cooper font-bold text-ink text-[16px] sm:text-[17px] leading-[1.22] mt-1 line-clamp-3 group-hover:text-primary transition-colors">{a.title}</h3>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ===================== Variante C =====================

export function TestataC({ titolo, intro, k, ultima, lang, collegati }: { titolo: string; intro: string; k: number; ultima: string | null; lang: Lang; collegati: Tag[] }) {
  const t = T[lang]
  return (
    <div className="mt-5 sm:mt-6">
      <h1 className="font-cooper font-bold text-ink text-[27px] leading-[1.1] sm:text-[38px] tracking-[-.02em]">{titolo}</h1>
      <div className="font-sans text-[12.5px] sm:text-[13px] text-meta mt-1.5">{t.articoli(k)}{ultima ? `  ·  ${t.aggiornato} ${fmtData(ultima, lang)}` : ''}</div>
      {intro && <p className="font-sans text-[15px] leading-[23px] text-corpo mt-2.5 max-w-[760px]">{intro}</p>}
      {collegati.length > 0 && (
        <nav aria-label={t.collegati} className="mt-3 -mx-[var(--gutter,16px)] sm:mx-0 px-[var(--gutter,16px)] sm:px-0 flex sm:flex-wrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {collegati.map(c => (
            <Link key={c.slug} href={`/tags/${c.slug}`} className="flex-none font-sans text-[13px] font-medium leading-5 px-3 py-1.5 rounded-full border border-line text-corpo whitespace-nowrap hover:border-primary hover:text-primary transition-colors">#{c.name}</Link>
          ))}
        </nav>
      )}
    </div>
  )
}

export function ListaC({ arts, lang, prima }: { arts: Articolo[]; lang: Lang; prima?: boolean }) {
  if (!arts.length) return null
  // gruppi per mese, nell'ordine degli articoli (dal più recente)
  const gruppi: { chiave: string; nome: string; voci: Articolo[] }[] = []
  for (const a of arts) {
    const chiave = (a.date || '').slice(0, 7) || '-'
    let g = gruppi[gruppi.length - 1]
    if (!g || g.chiave !== chiave) {
      const d = a.date ? new Date(a.date) : null
      const nome = d ? d.toLocaleDateString(LOC[lang], { month: 'long', year: 'numeric' }) : ''
      g = { chiave, nome: nome.charAt(0).toUpperCase() + nome.slice(1), voci: [] }
      gruppi.push(g)
    }
    g.voci.push(a)
  }
  return (
    <div className={`relative ${prima ? 'mt-5' : ''}`}>
      <span className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-line" aria-hidden />
      {gruppi.map((g, gi) => (
        <section key={`${g.chiave}-${gi}`} className="relative pl-[26px] mb-1.5">
          <span className="absolute left-0 top-[5px] w-3 h-3 rounded-full bg-[#0a7343] ring-2 ring-[rgb(var(--bg))]" aria-hidden />
          {g.nome && <h2 className="font-cooper font-bold text-[14px] sm:text-[15px] uppercase tracking-[.08em] text-[#0a7343]">{g.nome}</h2>}
          {g.voci.map((a, i) => {
            const img = fotoDi(a)
            return (
              <Link key={a.id} href={`/news/${a.slug}`} className="group flex items-start gap-3 sm:gap-5 py-3 sm:py-4 border-b border-line last:border-b-0">
                <span className="min-w-0 flex-1">
                  <Meta a={a} />
                  <h3 className="font-cooper font-bold text-ink text-[17px] sm:text-[21px] leading-[1.22] mt-1 line-clamp-3 group-hover:text-primary transition-colors">{a.title}</h3>
                  {a.subtitle && <p className="hidden sm:block font-sans text-[14.5px] leading-[21px] text-corpo line-clamp-2 mt-1.5">{a.subtitle}</p>}
                </span>
                {img && (
                  <span className="relative flex-none w-[78px] h-[78px] sm:w-[150px] sm:h-[100px] overflow-hidden rounded-[10px] bg-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...imgProps(img, '(min-width: 640px) 150px, 78px', [160, 240, 320])} alt={a.title} loading={prima && gi === 0 && i === 0 ? 'eager' : 'lazy'} decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" style={stileFoto(a, img)} />
                  </span>
                )}
              </Link>
            )
          })}
        </section>
      ))}
    </div>
  )
}
