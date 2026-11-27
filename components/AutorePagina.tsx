import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { autoriProfili, autoreBySlug, articoliByAutore, type Lang } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import LangMark from '@/components/LangMark'
import { ORG_ID, ldJson } from '@/lib/schema'
import { competenzeAutore } from '@/lib/autori-competenze'
import { visibilita, etichettaContatta } from '@/lib/autori-visibili'
import ContattaCollaboratore from '@/components/ContattaCollaboratore'

// Pagina del collaboratore (/team/<slug>, /de/team/<slug>, /fr/…, /en/…): foto, ruolo,
// biografia nella lingua della pagina, pulsante per scrivergli (l'email resta privata),
// articoli firmati. Una sola implementazione, quattro rotte.

const B = 'https://www.tuttoitalia.ch'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }
export const urlAutore = (slug: string, lang: Lang) => `${B}${PREF[lang]}/team/${slug}`
const HL: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

// Ruoli scritti nel vecchio Webflow un po' in inglese e un po' in italiano: qui nelle 4 lingue,
// forma maschile e femminile. Il genere lo sceglie l'admin nel gestionale (mai dedotto dal nome):
// finche' non c'e', se le due forme differiscono resta il testo originale del ruolo.
type Forme = [string, string]   // [maschile, femminile]
const uguale = (x: string): Forme => [x, x]
const RUOLI: Record<string, Record<Lang, Forme>> = {
  'ceo': { it: uguale('CEO'), de: uguale('CEO'), fr: uguale('CEO'), en: uguale('CEO') },
  'reporter': { it: uguale('Reporter'), de: ['Reporter', 'Reporterin'], fr: uguale('Reporter'), en: uguale('Reporter') },
  'journalist': { it: uguale('Giornalista'), de: ['Journalist', 'Journalistin'], fr: uguale('Journaliste'), en: uguale('Journalist') },
  'giornalista': { it: uguale('Giornalista'), de: ['Journalist', 'Journalistin'], fr: uguale('Journaliste'), en: uguale('Journalist') },
  'head of french-speaking switzerland': { it: uguale('Responsabile Svizzera romanda'), de: ['Verantwortlicher für die Westschweiz', 'Verantwortliche für die Westschweiz'], fr: uguale('Responsable Suisse romande'), en: uguale('Head of French-speaking Switzerland') },
  'reporter and professional photographer': { it: ['Reporter e fotografo professionista', 'Reporter e fotografa professionista'], de: ['Reporter und Berufsfotograf', 'Reporterin und Berufsfotografin'], fr: ['Reporter et photographe professionnel', 'Reporter et photographe professionnelle'], en: uguale('Reporter and professional photographer') },
  'motorcycle specialist': { it: ['Esperto di moto', 'Esperta di moto'], de: ['Motorrad-Experte', 'Motorrad-Expertin'], fr: uguale('Spécialiste moto'), en: uguale('Motorcycle specialist') },
  'nutritionist': { it: uguale('Nutrizionista'), de: ['Ernährungsberater', 'Ernährungsberaterin'], fr: uguale('Nutritionniste'), en: uguale('Nutritionist') },
  'head of events and shows': { it: uguale('Responsabile eventi e spettacoli'), de: ['Leiter Events und Shows', 'Leiterin Events und Shows'], fr: uguale('Responsable événements et spectacles'), en: uguale('Head of Events and Shows') },
  'responsabile eventi estero': { it: uguale('Responsabile eventi estero'), de: ['Verantwortlicher für Events im Ausland', 'Verantwortliche für Events im Ausland'], fr: uguale('Responsable événements à l’étranger'), en: uguale('Head of events abroad') },
  'tuttoitalia': { it: uguale('Redazione'), de: uguale('Redaktion'), fr: uguale('Rédaction'), en: uguale('Editorial team') },
}
function ruoloIn(pos: string, lang: Lang, genere: 'm' | 'f' | null): string {
  const f = pos ? RUOLI[pos.trim().toLowerCase()]?.[lang] : undefined
  if (!f) return pos || ''
  if (genere === 'm') return f[0]
  if (genere === 'f') return f[1]
  return f[0] === f[1] ? f[0] : pos
}

const T: Record<Lang, {
  articoliDi: (n: string) => string; redazioneBtn: string; contatti: string
  sintesi: (chi: string, n: number, anno: string, rub: string) => string; redazione: string; e: string; descr: (n: string, r: string) => string
}> = {
  it: { articoliDi: n => `Articoli di ${n}`, redazioneBtn: 'Contatta la redazione', contatti: '/contatti', e: 'e', redazione: 'La redazione di tuttoItalia.ch',
    sintesi: (c, n, a, r) => `${c} firma ${n} articoli${a ? ` dal ${a}` : ''}${r ? `, soprattutto nelle rubriche ${r}` : ''}.`,
    descr: (n, r) => `${n}${r ? `, ${r}` : ''}: tutti gli articoli su tuttoItalia.ch.` },
  de: { articoliDi: n => `Artikel von ${n}`, redazioneBtn: 'Redaktion kontaktieren', contatti: '/de/contatti', e: 'und', redazione: 'Die Redaktion von tuttoItalia.ch',
    sintesi: (c, n, a, r) => `${c} hat ${a ? `seit ${a} ` : ''}${n} Artikel veröffentlicht${r ? `, vor allem in den Rubriken ${r}` : ''}.`,
    descr: (n, r) => `${n}${r ? `, ${r}` : ''}: alle Artikel auf tuttoItalia.ch.` },
  fr: { articoliDi: n => `Articles de ${n}`, redazioneBtn: 'Contacter la rédaction', contatti: '/fr/contatti', e: 'et', redazione: 'La rédaction de tuttoItalia.ch',
    sintesi: (c, n, a, r) => `${c} signe ${n} articles${a ? ` depuis ${a}` : ''}${r ? `, surtout dans les rubriques ${r}` : ''}.`,
    descr: (n, r) => `${n}${r ? `, ${r}` : ''} : tous les articles sur tuttoItalia.ch.` },
  en: { articoliDi: n => `Articles by ${n}`, redazioneBtn: 'Contact the editorial team', contatti: '/en/contatti', e: 'and', redazione: 'The tuttoItalia.ch editorial team',
    sintesi: (c, n, a, r) => `${c} has written ${n} articles${a ? ` since ${a}` : ''}${r ? `, mainly in the ${r} sections` : ''}.`,
    descr: (n, r) => `${n}${r ? `, ${r}` : ''}: all articles on tuttoItalia.ch.` },
}

const bioIn = (bio: Partial<Record<Lang, string>>, lang: Lang) => (bio[lang] || '').trim()

export const paramsAutori = () => autoriProfili().map(a => ({ slug: a.slug }))

export function metadataAutore(slug: string, lang: Lang): Metadata {
  const a = autoreBySlug(slug)
  if (!a) return { title: 'tuttoItalia.ch' }
  const ruolo = ruoloIn(a.position, lang, visibilita(slug).genere)
  const bio = bioIn(a.bio, lang)
  const descrizione = (bio || T[lang].descr(a.nome, ruolo)).slice(0, 300)
  const languages: Record<string, string> = Object.fromEntries((Object.keys(PREF) as Lang[]).map(l => [HL[l], urlAutore(slug, l)]))
  languages['x-default'] = urlAutore(slug, 'it')
  return {
    title: `${a.nome}${ruolo ? ': ' + ruolo : ''}`,
    description: descrizione,
    alternates: { canonical: urlAutore(slug, lang), languages },
    openGraph: { title: a.nome, description: descrizione, images: [a.picture || 'https://www.tuttoitalia.ch/og/tuttoitalia.png'], type: 'profile' },
  }
}

export default function AutorePagina({ slug, lang }: { slug: string; lang: Lang }) {
  const a = autoreBySlug(slug)
  if (!a) notFound()
  const t = T[lang]
  const redazione = slug === 'la-redazione'
  const ruolo = ruoloIn(a.position, lang, visibilita(slug).genere)
  const bio = bioIn(a.bio, lang)

  // Articoli nella lingua della pagina; se non ne ha, gli originali italiani; se nemmeno, tutti
  const tutti = articoliByAutore(slug)
  const inLingua = tutti.filter(x => x.lang === lang)
  const base = inLingua.length ? inLingua : tutti.filter(x => x.lang === 'it').length ? tutti.filter(x => x.lang === 'it') : tutti
  const visti = new Set<string>()
  const arts = base.filter(x => (visti.has(x.title) ? false : (visti.add(x.title), true))).slice(0, 24)

  // Presentazione costruita sui fatti (articoli, da quando, rubriche) quando manca la biografia
  const sintesi = (() => {
    if (!base.length) return ''
    const anni = base.map(x => (x.date || '').slice(0, 4)).filter(Boolean).sort()
    const conta = new Map<string, number>()
    for (const x of base) {
      const r = (x.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
      if (r) conta.set(r, (conta.get(r) || 0) + 1)
    }
    const rub = [...conta.entries()].sort((p, q) => q[1] - p[1]).slice(0, 3).map(r => r[0])
    const elenco = rub.length > 1 ? `${rub.slice(0, -1).join(', ')} ${t.e} ${rub[rub.length - 1]}` : rub[0] || ''
    return t.sintesi(redazione ? t.redazione : a.nome, base.length, anni[0] || '', elenco)
  })()

  // Contatti privati di default: si mostrano (e finiscono nei dati strutturati) solo se
  // l'admin ha acceso la spunta nel gestionale. Vedi lib/autori-visibili.ts.
  const vis = visibilita(slug)
  const email = vis.email ? a.email : null
  const linkedin = vis.linkedin ? a.linkedin : null
  const twitter = vis.twitter ? a.twitter : null
  const sameAs = [linkedin, twitter].filter((s): s is string => !!s && /^https?:\/\//.test(s))
  const url = urlAutore(slug, lang)
  const idPersona = `${urlAutore(slug, 'it')}#person`   // la stessa persona in tutte le lingue
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    inLanguage: HL[lang],
    mainEntity: redazione ? { '@id': ORG_ID } : {
      '@type': 'Person',
      '@id': idPersona,
      name: a.nome,
      url: urlAutore(slug, 'it'),
      ...(a.picture ? { image: a.picture } : {}),
      ...(ruolo ? { jobTitle: ruolo } : {}),
      description: bio || sintesi,
      worksFor: { '@id': ORG_ID },
      ...(competenzeAutore(slug).length ? { knowsAbout: competenzeAutore(slug) } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
  }
  const iniziali = a.nome.split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="container-tt py-8 sm:py-12">
      <LangMark lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />

      {/* ===== Foto + nome + ruolo ===== */}
      <div className="flex items-center gap-5 sm:gap-7">
        {a.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.picture} alt={a.nome} width={144} height={144}
            className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover bg-line flex-none" />
        ) : (
          <span className="w-24 h-24 sm:w-36 sm:h-36 rounded-full bg-line flex-none flex items-center justify-center font-cooper font-bold text-[34px] text-night">
            {iniziali}
          </span>
        )}
        <div className="min-w-0">
          <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[42px] sm:leading-[48px] tracking-[-.01em]">{a.nome}</h1>
          {ruolo && <div className="font-cooper font-bold text-[13px] tracking-[.1em] uppercase text-primary mt-1.5">{ruolo}</div>}
        </div>
      </div>

      <hr className="my-6 sm:my-7 border-line" />

      {/* ===== Biografia ===== */}
      {(bio || sintesi) && (
        <div className="max-w-[820px] font-sans text-[17px] sm:text-[18px] leading-[28px] sm:leading-[30px] text-corpo space-y-3">
          {bio && <p>{bio}</p>}
          {sintesi && <p>{sintesi}</p>}
        </div>
      )}

      {/* ===== Contatta: il messaggio passa dal gestionale, l'email resta privata ===== */}
      {redazione
        ? <a href={t.contatti} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-cooper font-semibold text-[15px] text-white hover:opacity-90">{t.redazioneBtn}</a>
        : <ContattaCollaboratore slug={slug} nome={a.nome} lang={lang} etichetta={etichettaContatta(vis.genere, a.nome, lang)} />}

      {/* ===== Contatti pubblici: solo quelli accesi dall'admin ===== */}
      {(email || linkedin) && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {email && (
            <a href={`mailto:${email}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 font-cooper font-semibold text-[14px] text-ink hover:border-primary hover:text-primary transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" />
              </svg>
              {email}
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-line bg-card text-ink hover:border-primary hover:text-primary transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z" />
              </svg>
            </a>
          )}
        </div>
      )}

      {/* ===== Articoli ===== */}
      {arts.length > 0 && (
        <div className="mt-12 sm:mt-14">
          <div className="bordered-title"><h2 className="bt-heading">{t.articoliDi(a.nome)}</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-[37px] gap-y-10 mt-7">
            {arts.map(x => <ArticleCard key={x.id} a={x} cover />)}
          </div>
        </div>
      )}
    </div>
  )
}
