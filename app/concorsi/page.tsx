import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Concorsi', alternates: { canonical: 'https://www.tuttoitalia.ch/concorsi' } }

export default function Concorsi() {
  return (
    <div className="container-tt py-16 max-w-2xl text-center">
      <div className="bordered-title justify-center"><h1 className="bt-heading text-[26px]">Concorsi</h1></div>
      <p className="font-sans text-[17px] leading-7 text-corpo">Vinci biglietti per concerti, spettacoli ed eventi italiani in Svizzera.</p>
      <a href="https://concorsi.tuttoitalia.ch" className="btn-red mt-8">Vai ai concorsi</a>
    </div>
  )
}
