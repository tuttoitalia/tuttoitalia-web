import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Pubblicità', description: 'Fai pubblicità su tuttoItalia.ch: banner, articoli, newsletter. Preventivo self-service.' }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

export default function Pubblicita() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-gray-900">Pubblicità su tuttoItalia.ch</h1>
      <p className="mt-3 text-lg text-gray-600">Raggiungi il pubblico italofono in Svizzera: ~95.000 visitatori al mese, target premium.</p>

      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        {[
          { t: 'Banner', d: 'Leaderboard, skyscraper, box. JPEG, GIF, PNG e video.' },
          { t: 'Articolo redazionale', d: 'Contenuto sponsorizzato, fino a 4 lingue.' },
          { t: 'Newsletter', d: 'Invio dedicato agli iscritti profilati.' },
        ].map(x => (
          <div key={x.t} className="rounded-xl border border-gray-200 p-5">
            <div className="font-bold text-brand-green">{x.t}</div>
            <p className="text-sm text-gray-500 mt-1">{x.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl bg-brand-green text-white p-6 sm:p-8 text-center">
        <h2 className="text-xl font-bold">Richiedi un preventivo</h2>
        <p className="text-sm text-white/80 mt-1">Compila la richiesta: ricevi la proposta e attivi la campagna.</p>
        <a href={`${ADMIN}/preventivo`} className="inline-block mt-4 bg-white text-brand-green font-semibold px-6 py-3 rounded-xl hover:bg-gray-100 transition">
          Preventivo online →
        </a>
      </div>

      <p className="text-sm text-gray-500 mt-8">Oppure scrivici a <a href="mailto:cirano@tuttoitalia.ch" className="text-brand-green underline">cirano@tuttoitalia.ch</a>.</p>
    </div>
  )
}
