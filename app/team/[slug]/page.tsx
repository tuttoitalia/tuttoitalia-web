import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { autoriProfili, autoreBySlug, articoliByAutore } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'

export function generateStaticParams() {
  return autoriProfili().map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = autoreBySlug(slug)
  if (!a) return { title: 'Autore' }
  const bio = a.bio.it || a.bio.en || a.bio.de || a.bio.fr || ''
  return {
    title: `${a.nome}${a.position ? ' — ' + a.position : ''}`,
    description: bio,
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

  return (
    <div className="container-tt py-8 sm:py-10">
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
      {bio && (
        <p className="max-w-[820px] font-sans text-[17px] sm:text-[18px] leading-[28px] sm:leading-[30px] text-corpo">{bio}</p>
      )}

      {/* ===== Contatti: email + LinkedIn (come 20min) ===== */}
      {(a.email || a.linkedin) && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {a.email && (
            <a href={`mailto:${a.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 font-cooper font-semibold text-[14px] text-ink hover:border-primary hover:text-primary transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" />
              </svg>
              {a.email}
            </a>
          )}
          {a.linkedin && (
            <a href={a.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-line bg-white text-ink hover:border-primary hover:text-primary transition-colors">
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
