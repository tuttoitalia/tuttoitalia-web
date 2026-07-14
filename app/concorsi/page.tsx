import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Concorsi' }

export default function Concorsi() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <h1 className="text-3xl font-extrabold text-gray-900">Concorsi</h1>
      <p className="mt-3 text-gray-600">Vinci biglietti per concerti, spettacoli ed eventi italiani in Svizzera.</p>
      <a href="https://concorsi.tuttoitalia.ch" className="inline-block mt-6 bg-brand-red text-white font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition">
        Vai ai concorsi →
      </a>
    </div>
  )
}
