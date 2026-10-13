import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { autoriProfili, autoreBySlug, articoliByAutore } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import { ORG_ID, ldJson } from '@/lib/schema'
import { competenzeAutore } from '@/lib/autori-competenze'
import { visibilita, ETICHETTA_CONTATTA } from '@/lib/autori-visibili'
import ContattaCollaboratore from '@/components/ContattaCollaboratore'

export function generateStaticParams() {
  return autoriProfili().map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = autoreBySlug(slug)
  if (!a) return { title: 'Autore' }
  const bio = a.bio.it || a.bio.en || a.bio.de || a.bio.fr || ''
  return {
    title: `${a.nome}${a.position ? ': ' + a.position : ''}`,
    description: bio || `${a.nome}${a.position ? `, ${a.position}` : ''}: tutti gli articoli su tuttoItalia.ch.`,
    alternates: { canonical: `https://www.tuttoitalia.ch/team/${slug}` },
    openGraph: { title: a.nome, description: bio, images: a.picture ? [a.picture] : [], type: 'profile' },
  }
}

export default async function AutorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = autoreBySlug(slug)
  if (!a) notFound()

  const bio = a.bio.it || a.bio.en || a.bio.de || a.bio.fr || ''
  // Articoli dell'autore: prima gli italiani; se non ne ha, tutti (senza doppioni per titolo).
  let arts = articoliByAutore(slug, 'it')
  if (arts.length === 0) {
    const visti = new Set<string>()
    arts = articoliByAutore(slug).filter(x => (visti.has(x.title) ? false : (visti.add(x.title), true)))
  }
  arts = arts.slice(0, 24)

  const iniziali = a.nome.split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase()
  const redazione = slug === 'la-redazione'
  // Presentazione costruita sui fatti (articoli firmati, da quando, rubriche) per chi non ha
  // ancora una biografia: una pagina autore vuota non dice niente a lettori, Google e motori AI.
  // le traduzioni non sono articoli in piu': si contano gli originali italiani (se ci sono),
  // cosi' anche i nomi delle rubriche escono in italiano
  const tuttiLingue = articoliByAutore(slug)
  const soloIt = tuttiLingue.filter(x => x.lang === 'it')
  const tutti = soloIt.length ? soloIt : tuttiLingue
  const sintesi = (() => {
    if (!tutti.length) return ''
    const anni = tutti.map(x => (x.date || '').slice(0, 4)).filter(Boolean).sort()
    const conta = new Map<string, number>()
    for (const x of tutti) {
      const r = (x.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
      if (r) conta.set(r, (conta.get(r) || 0) + 1)
    }
    const rub = [...conta.entries()].sort((p, q) => q[1] - p[1]).slice(0, 3).map(r => r[0])
    const elenco = rub.length > 1 ? `${rub.slice(0, -1).join(', ')} e ${rub[rub.length - 1]}` : rub[0]
    const chi = redazione ? 'La redazione di tuttoItalia.ch firma' : `${a.nome} firma`
    return `${chi} ${tutti.length} articoli${anni[0] ? ` dal ${anni[0]}` : ''}${elenco ? `, soprattutto nelle rubriche ${elenco}` : ''}.`
  })()
  const url = `https://www.tuttoitalia.ch/team/${slug}`
  // Contatti privati di default: si mostrano (e finiscono nei dati strutturati) solo se
  // l'admin ha acceso la spunta nel gestionale. Vedi lib/autori-visibili.ts.
  const vis = visibilita(slug)
  const email = vis.email ? a.email : null
  const linkedin = vis.linkedin ? a.linkedin : null
  const twitter = vis.twitter ? a.twitter : null
  const sameAs = [linkedin, twitter].filter((s): s is string => !!s && /^https?:\/\//.test(s))
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    mainEntity: redazione ? { '@id': ORG_ID } : {
      '@type': 'Person',
      '@id': `${url}#person`,
      name: a.nome,
      url,
      ...(a.picture ? { image: a.picture } : {}),
      ...(a.position ? { jobTitle: a.position } : {}),
      description: bio || sintesi,
      worksFor: { '@id': ORG_ID },
      ...(competenzeAutore(slug).length ? { knowsAbout: competenzeAutore(slug) } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
  }

  return (
    <div className="container-tt py-8 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      {/* ===== Banner + avatar sovrapposto (come 20min) ===== */}
      <div className="relative">
        <div className="h-[180px] sm:h-[240px] rounded-2xl overflow-hidden bg-gradient-to-br from-night via-[#242424] to-[#3a1414] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="tuttoItalia.ch" className="h-9 sm:h-12 w-auto opacity-95" />
        </div>
        <div className="absolute left-5 sm:left-10 -bottom-12 sm:-bottom-16">
          {a.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.picture} alt={a.nome}
              className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover ring-4 ring-white bg-line shadow-md" />
          ) : (
            <span className="w-24 h-24 sm:w-36 sm:h-36 rounded-full ring-4 ring-white bg-line shadow-md flex items-center justify-center font-cooper font-bold text-[34px] text-night">
              {iniziali}
            </span>
          )}
        </div>
      </div>

      {/* ===== Nome + ruolo (spazio per l'avatar) ===== */}
      <div className="mt-14 sm:mt-20 pl-1">
        <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[42px] sm:leading-[48px] tracking-[-.01em]">{a.nome}</h1>
        {a.position && (
          <div className="font-cooper font-bold text-[13px] tracking-[.1em] uppercase text-primary mt-1.5">{a.position}</div>
        )}
      </div>

      <hr className="my-6 sm:my-7 border-line" />

      {/* ===== Bio ===== */}
      {(bio || sintesi) && (
        <div className="max-w-[820px] font-sans text-[17px] sm:text-[18px] leading-[28px] sm:leading-[30px] text-corpo space-y-3">
          {bio && <p>{bio}</p>}
          {sintesi && <p>{sintesi}</p>}
        </div>
      )}

      {/* ===== Contatta: il messaggio passa dal gestionale, l'email resta privata ===== */}
      {redazione
        ? <a href="/contatti" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-cooper font-semibold text-[15px] text-white hover:opacity-90">Contatta la redazione</a>
        : <ContattaCollaboratore slug={slug} nome={a.nome} etichetta={ETICHETTA_CONTATTA(vis.genere, a.nome)} />}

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

      {/* ===== Articoli dell'autore ===== */}
      {arts.length > 0 && (
        <div className="mt-12 sm:mt-14">
          <div className="bordered-title"><h2 className="bt-heading">Articoli di {a.nome}</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-[37px] gap-y-10 mt-7">
            {arts.map(x => <ArticleCard key={x.id} a={x} cover />)}
          </div>
        </div>
      )}
    </div>
  )
}
