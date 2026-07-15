import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Contatti' }

export default function Contatti() {
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Contatti</h1></div>
      <div className="space-y-2 font-sans text-[16px] leading-6 text-corpo">
        <p className="font-cooper font-bold text-ink">Tuttoitalia GmbH</p>
        <p>Hermetschloostrasse 77, 8048 Zurigo</p>
        <p>Telefono: <a href="tel:+41445063052" className="text-primary underline">+41 (0)44 506 30 52</a></p>
        <p>Email: <a href="mailto:cirano@tuttoitalia.ch" className="text-primary underline">cirano@tuttoitalia.ch</a></p>
        <p>Pubblicità: <a href="/pubblicita/" className="text-primary underline">richiedi un preventivo</a></p>
      </div>
    </div>
  )
}
