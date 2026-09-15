import type { Metadata } from 'next'
import ContattiForm from '@/components/ContattiForm'

export const metadata: Metadata = {
  title: 'Contatti',
  description: 'Scrivi a tuttoItalia.ch: domande, richieste di intervista o segnalazione del tuo evento in Svizzera. Tuttoitalia GmbH, Zurigo.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/contatti' },
}

export default function Contatti() {
  return (
    <div className="container-tt py-10 max-w-4xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Scrivici</h1></div>
      <p className="font-sans text-[16px] leading-6 text-corpo max-w-2xl mb-8">
        Scriveteci per domande, per un&apos;intervista o semplicemente per informarci sul vostro evento in programma in Svizzera.
      </p>

      <div className="grid lg:grid-cols-[1fr_.8fr] gap-10">
        {/* Modulo */}
        <div>
          <ContattiForm />
        </div>

        {/* Recapiti */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-card p-6">
            <div className="font-cooper font-bold text-ink text-[16px] mb-1.5">Tuttoitalia GmbH</div>
            <p className="font-sans text-[15px] leading-6 text-corpo">Hermetschloostrasse 77<br />8048 Zurigo · Svizzera</p>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-3">Telefono<br /><a href="tel:+41445063052" className="text-primary hover:underline">+41 (0)44 506 30 52</a></p>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-3">E-mail<br /><a href="mailto:cirano@tuttoitalia.ch" className="text-primary hover:underline">cirano@tuttoitalia.ch</a></p>
          </div>
          <div className="rounded-xl border border-line bg-card p-6">
            <div className="font-cooper font-semibold text-ink text-[15px] mb-1">Vuoi fare pubblicità?</div>
            <p className="font-sans text-[14px] leading-5 text-corpo mb-2">Raggiungi gli italiani in Svizzera con noi.</p>
            <a href="/pubblicita" className="text-primary font-cooper font-semibold text-[14px] hover:underline">Richiedi un preventivo →</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
