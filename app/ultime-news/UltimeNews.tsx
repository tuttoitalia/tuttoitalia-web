import { nomeCitta } from '@/lib/eventi-i18n'
import Link from '@/components/Link'
import type { Metadata } from 'next'
import { articoliByLang, fmtData, diAutore, type Lang, type Articolo } from '@/lib/content'
import { LETTERE } from '@/lib/i18n'
import { menuDi } from '@/lib/impostazioni'
import { tuttiEventi } from '@/lib/eventi'
import { eventoPathL, LOCALE } from '@/lib/eventi-i18n'
import { alternatesLingue } from '@/lib/seo'
import { stileFotoNonIngrandita } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'
import { conFotoPosto, conZoom, fotoCard, posManuale, type PostoFoto, type PostoManuale } from '@/lib/foto-card'
import BannerSlot from '@/components/BannerSlot'
import '@/lib/primo-del-mese'

// Ultime notizie nelle quattro lingue: /ultime-news e /de|fr|en/ultime-news, ognuna con
// gli articoli della propria lingua. Impaginazione "filo del giorno" (variante B scelta da
// Cirano il 02.11.2026): testata scura con ricerca, notizie raggruppate per giorno, la prima
// in grande; a destra rubriche e prossimi eventi. Le lettere dei lettori hanno il riquadro crema.
const T: Record<Lang, {
  titolo: string; descr: string; intro: string; aggiornato: string; cerca: string; cercaPh: string; cercaBtn: string
  rubriche: string; tutte: string; calendario: string; tuttiEventi: string; precedenti: string; lettera: string
}> = {
  it: { titolo: 'Ultime News', descr: 'Tutte le ultime notizie italiane in Svizzera su tuttoItalia.ch.',
    intro: 'Tutto quello che abbiamo pubblicato, dal più recente: notizie, interviste e lettere della comunità italiana in Svizzera.',
    aggiornato: 'Aggiornato il', cerca: 'Cerca nelle notizie', cercaPh: 'Un nome, un luogo, un argomento', cercaBtn: 'Cerca',
    rubriche: 'Sfoglia per rubrica', tutte: 'Tutte', calendario: 'In calendario', tuttiEventi: 'Tutti gli eventi', precedenti: 'Archivio delle notizie', lettera: 'Lettera' },
  de: { titolo: 'Aktuelle News', descr: 'Alle aktuellen italienischen News aus der Schweiz auf tuttoItalia.ch.',
    intro: 'Alles, was wir veröffentlicht haben, das Neueste zuerst: Nachrichten, Interviews und Leserbriefe der italienischen Gemeinschaft in der Schweiz.',
    aggiornato: 'Aktualisiert am', cerca: 'In den News suchen', cercaPh: 'Ein Name, ein Ort, ein Thema', cercaBtn: 'Suchen',
    rubriche: 'Nach Rubrik', tutte: 'Alle', calendario: 'Im Kalender', tuttiEventi: 'Alle Events', precedenti: 'News-Archiv', lettera: 'Leserbrief' },
  fr: { titolo: 'Dernières nouvelles', descr: 'Toutes les dernières nouvelles italiennes de Suisse sur tuttoItalia.ch.',
    intro: 'Tout ce que nous avons publié, du plus récent au plus ancien : actualités, interviews et courrier de la communauté italienne en Suisse.',
    aggiornato: 'Mis à jour le', cerca: 'Chercher dans les nouvelles', cercaPh: 'Un nom, un lieu, un sujet', cercaBtn: 'Chercher',
    rubriche: 'Par rubrique', tutte: 'Toutes', calendario: 'Au calendrier', tuttiEventi: 'Tous les événements', precedenti: 'Archives des nouvelles', lettera: 'Courrier' },
  en: { titolo: 'Latest news', descr: 'All the latest Italian news from Switzerland on tuttoItalia.ch.',
    intro: 'Everything we have published, newest first: news, interviews and letters from the Italian community in Switzerland.',
    aggiornato: 'Updated on', cerca: 'Search the news', cercaPh: 'A name, a place, a topic', cercaBtn: 'Search',
    rubriche: 'Browse by section', tutte: 'All', calendario: 'Coming up', tuttiEventi: 'All events', precedenti: 'News archive', lettera: 'Letter' },
}

export function metaUltime(lang: Lang): Metadata {
  return { title: T[lang].titolo, description: T[lang].descr, alternates: alternatesLingue('/ultime-news', lang) }
}

const pref = (lang: Lang) => (lang === 'it' ? '' : `/${lang}`)
const senzaParentesi = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '')
const giornoZurigo = (d: string | null) => (d ? new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }) : '')

/** Intestazione del giorno: "Lunedì" in evidenza, poi "2 novembre" (1° del mese con l'ordinale). */
function etichettaGiorno(g: string, lang: Lang): { nome: string; data: string } {
  const d = new Date(`${g}T12:00:00Z`)
  const nome = d.toLocaleDateString(LOCALE[lang], { weekday: 'long', timeZone: 'UTC' })
  const data = d.toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' })
  return { nome: nome.charAt(0).toUpperCase() + nome.slice(1), data }
}

function Etichetta({ a, lettera }: { a: Articolo; lettera?: string }) {
  if (!a.category_name) return null
  return <span className={`font-cooper font-bold text-[11px] tracking-[.12em] uppercase ${lettera ? 'text-[#7a5a00] dark-crema' : 'text-primary'}`}>{lettera || senzaParentesi(a.category_name)}</span>
}

function Autore({ a }: { a: Articolo }) {
  if (!a.author) return null
  return <span className="meta-text">{diAutore(a)} {senzaParentesi(a.author)}</span>
}

// Taglio come nelle card della home (02.11.2026, Cirano: la testa di Brignano tagliata in Ultime News):
// la foto e il punto scelti nel gestionale per quel formato, se no il ritaglio sui volti per la
// proporzione del riquadro. Prima la foto restava centrata.
function Foto({ a, sizes, larghezze, className, eager, ratio, posto = 'card', manuale }: { a: Articolo; sizes: string; larghezze: number[]; className: string; eager?: boolean; ratio: number; posto?: PostoFoto; manuale: PostoManuale }) {
  const x = conFotoPosto(a, posto)
  const { src, pos: auto } = fotoCard(x, ratio)
  const pos = posManuale(a, manuale) || auto // punto scelto a mano nella finestra Foto e video (02.11.2026)
  if (!src) return null
  return (
    // riquadro che taglia lo zoom: senza, le foto ingrandite uscivano dalle card (Cirano, 9.12.2026)
    <span className={`relative block overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...imgProps(src, sizes, larghezze)} alt={a.title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
        className="absolute inset-0 block w-full h-full object-cover" style={conZoom(a, manuale === 'un16' || manuale === 'un1' ? manuale : 'card', stileFotoNonIngrandita(src === x.thumb ? x.focus_thumb : x.focus_image, { objectPosition: pos || '50% 50%' }), undefined, src)} />
    </span>
  )
}

export default function UltimeNews({ lang }: { lang: Lang }) {
  const t = T[lang]
  const arts = articoliByLang(lang).slice(0, 40)
  const slugLettere = LETTERE[lang].slug
  const eLettera = (a: Articolo) => a.category_slug === slugLettere

  // gruppi per giorno (fuso di Zurigo), nell'ordine in cui arrivano (dal piu' recente)
  const giorni: { g: string; arts: Articolo[] }[] = []
  for (const a of arts) {
    const g = giornoZurigo(a.date)
    const ultimo = giorni[giorni.length - 1]
    if (ultimo && ultimo.g === g) ultimo.arts.push(a)
    else giorni.push({ g, arts: [a] })
  }

  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  const prossimi = tuttiEventi().filter(e => (e.date || '') >= oggi).sort((a, b) => Number(b.mediaPartner) - Number(a.mediaPartner) || (a.date || '').localeCompare(b.date || '')).slice(0, 4)
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  const rubriche = menuDi(lang)

  const cardLettera = 'bg-[#fff8e6] border border-[#f0e2b8]'
  const titoloCard = 'font-cooper font-bold text-ink group-hover:text-primary transition-colors'

  return (
    <div className="bg-[rgb(var(--adfill))]">
      <style>{`:root[data-theme="dark"] .ultime-lettera{background:rgb(var(--card));border-color:rgb(var(--line))}:root[data-theme="dark"] .dark-crema{color:rgb(var(--primary))}`}</style>

      <div className="bg-night text-white">
        <div className="container-tt py-10 sm:py-12 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5 min-w-0 max-w-[620px]">
            {arts[0]?.date && <span className="font-cooper font-bold text-[12px] tracking-[.16em] uppercase text-[#ff9a9a]">{t.aggiornato} {fmtData(arts[0].date, lang)}</span>}
            <h1 className="font-cooper font-bold text-[40px] leading-[1.05] sm:text-[58px]">{t.titolo}</h1>
            <p className="font-sans text-[16px] sm:text-[17px] leading-relaxed text-white/80">{t.intro}</p>
          </div>
          <form action={`${pref(lang)}/ricerca`} method="get" role="search" className="w-full sm:w-auto flex flex-col gap-1.5">
            <label htmlFor="ultime-cerca" className="text-[13px] text-white/75">{t.cerca}</label>
            <div className="flex gap-2">
              <input id="ultime-cerca" name="q" type="search" placeholder={t.cercaPh}
                className="min-w-0 flex-1 sm:w-[300px] text-[16px] px-4 py-3 rounded-md bg-white/10 border border-white/25 text-white placeholder:text-white/55 focus:outline-none focus:border-white/60" />
              <button type="submit" className="px-5 rounded-md bg-primary text-white font-cooper font-semibold text-[15px]">{t.cercaBtn}</button>
            </div>
          </form>
        </div>
      </div>

      <div className="container-tt py-10 sm:py-12 flex flex-wrap items-start gap-10 lg:gap-12">
        <div className="flex-[999_1_620px] min-w-0 flex flex-col gap-10">
          {giorni.map((gr, gi) => {
            const et = etichettaGiorno(gr.g, lang)
            const primo = gi === 0 ? gr.arts[0] : null
            const resto = primo ? gr.arts.slice(1) : gr.arts
            return (
              <section key={gr.g || gi} className="flex flex-col gap-4">
                {gr.g && (
                  <h2 className="flex items-baseline gap-3 font-cooper font-bold text-[15px] tracking-[.12em] uppercase">
                    <span className={gi === 0 ? 'text-primary' : 'text-ink'}>{et.nome}</span>
                    <span className="text-meta tracking-normal normal-case font-semibold">{et.data}</span>
                  </h2>
                )}

                {primo && (
                  <Link href={`/news/${primo.slug}`} className="group grid md:grid-cols-[1.1fr_1fr] bg-card rounded-[10px] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,.06)]">
                    <Foto a={primo} eager ratio={1.2} posto="un16" manuale="un16" sizes="(min-width: 1024px) 480px, 100vw" larghezze={[480, 640, 960, 1200]} className="w-full h-full min-h-[240px] md:min-h-[340px] max-h-[460px] object-cover" />
                    <span className="flex flex-col justify-center gap-3 p-6 sm:p-9">
                      <Etichetta a={primo} lettera={eLettera(primo) ? t.lettera : undefined} />
                      <span className={`${titoloCard} text-[26px] leading-[1.12] sm:text-[34px]`}>{primo.title}</span>
                      {primo.subtitle && <span className="font-sans text-[16px] leading-relaxed text-corpo line-clamp-4">{primo.subtitle}</span>}
                      <Autore a={primo} />
                    </span>
                  </Link>
                )}

                {resto.length === 1 && (() => { const a = resto[0]; const l = eLettera(a); return (
                  <Link href={`/news/${a.slug}`} className={`group grid ${a.thumb || a.image ? 'grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[200px_minmax(0,1fr)]' : 'grid-cols-1'} gap-4 sm:gap-6 items-center rounded-[10px] p-3 sm:p-4 ${l ? `${cardLettera} ultime-lettera` : 'bg-card'}`}>
                    <Foto a={a} ratio={1} posto="un1" manuale="un1" sizes="(min-width: 640px) 200px, 96px" larghezze={[200, 400]} className="w-full aspect-square object-cover rounded-md" />
                    <span className="flex flex-col gap-2 min-w-0">
                      <Etichetta a={a} lettera={l ? t.lettera : undefined} />
                      <span className={`${titoloCard} text-[18px] leading-[1.2] sm:text-[24px]`}>{a.title}</span>
                      {a.subtitle && <span className="hidden sm:block font-sans text-[15px] leading-normal text-corpo line-clamp-2">{a.subtitle}</span>}
                      <Autore a={a} />
                    </span>
                  </Link>
                ) })()}

                {resto.length === 2 && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {resto.map(a => eLettera(a) ? (
                      <Link key={a.id} href={`/news/${a.slug}`} className={`group flex flex-col justify-between gap-5 rounded-[10px] p-6 ${cardLettera} ultime-lettera`}>
                        <span className="flex flex-col gap-2.5">
                          <Etichetta a={a} lettera={t.lettera} />
                          <span className={`${titoloCard} text-[21px] leading-[1.2]`}>{a.title}</span>
                          {a.subtitle && <span className="font-sans text-[15px] leading-normal text-corpo line-clamp-3">{a.subtitle}</span>}
                        </span>
                        <span className="flex items-center gap-2.5">
                          {(a.thumb || a.image) && <Foto a={a} ratio={1} posto="mini" manuale="mini" sizes="40px" larghezze={[80]} className="w-10 h-10 rounded-full object-cover" />}
                          <Autore a={a} />
                        </span>
                      </Link>
                    ) : (
                      <Link key={a.id} href={`/news/${a.slug}`} className="group flex flex-col bg-card rounded-[10px] overflow-hidden">
                        <Foto a={a} ratio={16 / 9} posto="un16" manuale="un16" sizes="(min-width: 640px) 400px, 100vw" larghezze={[400, 640, 800]} className="w-full aspect-video object-cover" />
                        <span className="flex flex-col gap-2 p-5">
                          <Etichetta a={a} />
                          <span className={`${titoloCard} text-[19px] leading-[1.22]`}>{a.title}</span>
                          <Autore a={a} />
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {resto.length >= 3 && (
                  <div className="flex flex-col bg-card rounded-[10px] px-4 sm:px-5 py-1">
                    {resto.map((a, i) => { const l = eLettera(a); return (
                      <Link key={a.id} href={`/news/${a.slug}`} className={`group grid ${a.thumb || a.image ? 'grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[120px_minmax(0,1fr)]' : 'grid-cols-1'} gap-4 sm:gap-5 items-center py-4 ${i ? 'border-t border-line' : ''}`}>
                        <Foto a={a} ratio={l ? 1 : 4 / 3} manuale={l ? 'mini' : 'riga'} sizes="120px" larghezze={[240]} className={`w-full aspect-[4/3] object-cover ${l ? 'rounded-full aspect-square w-16 sm:w-20 justify-self-center' : 'rounded-md'}`} />
                        <span className="flex flex-col gap-1.5 min-w-0">
                          <Etichetta a={a} lettera={l ? t.lettera : undefined} />
                          <span className={`${titoloCard} text-[17px] leading-[1.22] sm:text-[19px]`}>{a.title}</span>
                        </span>
                      </Link>
                    ) })}
                  </div>
                )}

                {gi === 1 && (
                  <div className="bg-[rgb(var(--adfill))] rounded-[10px] p-4 sm:p-6 mt-2">
                    <BannerSlot slot="ultime-mid" variant="square" label="top" />
                  </div>
                )}
              </section>
            )
          })}

          <Link href={`${pref(lang)}/archivio`} className="self-center border-2 border-ink text-ink hover:border-primary hover:text-primary font-cooper font-semibold text-[15px] px-8 py-3.5 rounded-full">{t.precedenti}</Link>
        </div>

        <aside className="flex-[1_1_300px] min-w-0 flex flex-col gap-5">
          {rubriche.length > 0 && (
            <div className="bg-card rounded-[10px] p-6 flex flex-col gap-3.5">
              <h2 className="font-cooper font-bold text-[13px] tracking-[.12em] uppercase text-ink">{t.rubriche}</h2>
              <div className="flex flex-wrap gap-2 font-cooper font-semibold text-[13px]">
                <span className="bg-primary text-white rounded-full px-3.5 py-2">{t.tutte}</span>
                {rubriche.map(v => (
                  <Link key={v.slug} href={v.href || `/rubrica/${v.slug}`} className="bg-[rgb(var(--adfill))] text-ink hover:text-primary rounded-full px-3.5 py-2">{v.label}</Link>
                ))}
                <Link href={`/rubrica/${slugLettere}`} className="bg-[rgb(var(--adfill))] text-ink hover:text-primary rounded-full px-3.5 py-2">{LETTERE[lang].voce}</Link>
              </div>
            </div>
          )}

          {prossimi.length > 0 && (
            <div className="bg-card rounded-[10px] p-6 flex flex-col">
              <h2 className="font-cooper font-bold text-[13px] tracking-[.12em] uppercase text-ink pb-2">{t.calendario}</h2>
              {prossimi.map(e => {
                const d = e.date ? new Date(`${e.date.slice(0, 10)}T12:00:00Z`) : null
                return (
                  <Link key={e.slug} href={eventoPathL(e.slug, lang)} className="group flex gap-3.5 py-3 border-t border-line">
                    <span className="flex-none w-11 flex flex-col items-center leading-none">
                      <span className="font-cooper font-bold text-[24px] text-primary">{d ? d.getUTCDate() : ''}</span>
                      <span className="font-cooper font-bold text-[11px] uppercase tracking-[.08em] text-meta mt-1">{d ? d.toLocaleDateString(LOCALE[lang], { month: 'short', timeZone: 'UTC' }).replace('.', '') : ''}</span>
                    </span>
                    <span className="min-w-0 flex flex-col gap-0.5">
                      <span className="font-cooper font-semibold text-[15px] leading-snug text-ink group-hover:text-primary">{e.title}</span>
                      <span className="text-[13px] text-meta">{[e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(', ')}</span>
                    </span>
                  </Link>
                )
              })}
              <Link href={`${pref(lang)}/eventi`} className="leggi mt-2 self-start">{t.tuttiEventi}</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
