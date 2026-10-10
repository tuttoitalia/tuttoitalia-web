import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { anniArchivio, articoliAnno, MESI } from '@/lib/archivio'
import { fmtData } from '@/lib/content'

export const dynamicParams = false

export function generateStaticParams() {
  return anniArchivio().map(({ anno }) => ({ anno }))
}

export async function generateMetadata({ params }: { params: Promise<{ anno: string }> }): Promise<Metadata> {
  const { anno } = await params
  return {
    title: `Archivio ${anno}`,
    description: `Tutti gli articoli pubblicati da tuttoItalia.ch nel ${anno}, mese per mese.`,
    alternates: { canonical: `https://www.tuttoitalia.ch/archivio/${anno}` },
  }
}

export default async function ArchivioAnnoPage({ params }: { params: Promise<{ anno: string }> }) {
  const { anno } = await params
  const mesi = articoliAnno(anno)
  if (!mesi.length) notFound()
  const anni = anniArchivio()
  return (
    <div className="container-tt py-10 max-w-3xl">
      <p className="meta-text"><Link href="/archivio" className="hover:text-primary">Archivio</Link></p>
      <div className="bordered-title mt-2"><h1 className="bt-heading text-[26px]">Archivio {anno}</h1></div>
      {mesi.map(({ mese, arts }) => (
        <section key={mese} className="mt-8">
          <h2 className="font-cooper font-semibold text-[22px] border-b border-line pb-1">{MESI[mese]} {anno}</h2>
          <ul className="mt-3 space-y-2">
            {arts.map(a => (
              <li key={a.id} className="font-sans text-[16px] leading-[22px]">
                <span className="meta-text mr-2 uppercase">{a.lang}</span>
                <Link href={`/news/${a.slug}`} className="text-ink hover:text-primary">{a.title}</Link>
                <span className="meta-text ml-2">{fmtData(a.date, a.lang)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <nav className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-6">
        {anni.map(x => x.anno === anno
          ? <span key={x.anno} className="font-cooper font-semibold">{x.anno}</span>
          : <Link key={x.anno} href={`/archivio/${x.anno}`} className="font-cooper hover:text-primary">{x.anno}</Link>)}
        <Link href="/tags" className="font-cooper hover:text-primary ml-auto">Argomenti A-Z</Link>
      </nav>
    </div>
  )
}
