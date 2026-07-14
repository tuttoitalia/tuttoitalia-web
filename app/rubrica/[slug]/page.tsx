import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tutteCategorie, categoriaBySlug, articoliByCategoria } from '@/lib/content'
import ArticleCard from '@/components/ArticleCard'
import BannerSlot from '@/components/BannerSlot'

export function generateStaticParams() {
  return tutteCategorie().map(c => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  return { title: cat?.name ?? 'Rubrica' }
}

export default async function RubricaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) notFound()
  const arts = articoliByCategoria(slug)

  return (
    <div className="max-w-content mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold text-gray-900 border-l-4 border-brand-green pl-3 mb-6">{cat.name}</h1>
      {arts.length === 0 ? (
        <p className="text-gray-400">Nessun articolo in questa rubrica.</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {arts.slice(0, 9).map(a => <ArticleCard key={a.id} a={a} />)}
          </div>
          <BannerSlot slot="rubrica-leaderboard" className="my-8" />
          {arts.length > 9 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {arts.slice(9).map(a => <ArticleCard key={a.id} a={a} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
