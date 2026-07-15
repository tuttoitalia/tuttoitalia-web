import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Pubblicità', description: 'Fai pubblicità su tuttoItalia.ch: banner, articoli, newsletter. Preventivo self-service.' }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

export default function Pubblicita() {
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Pubblicità su tuttoItalia.ch</h1></div>
      <p className="font-sans text-[18px] leading-[28px] text-corpo">Raggiungi il pubblico italofono in Svizzera: ~95&apos;000 visitatori al mese, target premium.</p>

      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        {[
          { t: 'Banner', d: 'Leaderboard, box e verticali. JPEG, GIF, PNG e video.' },
          { t: 'Articolo redazionale', d: 'Contenuto sponsorizzato, fino a 4 lingue.' },
          { t: 'Newsletter', d: 'Invio dedicato agli iscritti profilati.' },
        ].map(x => (
          <div key={x.t} className="border border-line p-5">
            <div className="font-cooper font-bold text-ink">{x.t}</div>
            <p className="font-sans text-[14px] text-adlabel mt-1">{x.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-night text-white p-6 sm:p-10 text-center">
        <h2 className="font-cooper font-bold text-[24px]">Richiedi un preventivo</h2>
        <p className="font-sans text-[15px] text-white/80 mt-1">Compila la richiesta: ricevi la proposta e attivi la campagna.</p>
        <a href={`${ADMIN}/preventivo`} className="btn-red mt-6">Preventivo online</a>
      </div>

      <p className="font-sans text-[14px] text-adlabel mt-8">Oppure scrivici a <a href="mailto:cirano@tuttoitalia.ch" className="text-primary underline">cirano@tuttoitalia.ch</a>.</p>
    </div>
  )
}
