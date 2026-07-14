import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Contatti' }

export default function Contatti() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Contatti</h1>
      <div className="space-y-2 text-gray-700">
        <p><strong>Tuttoitalia GmbH</strong></p>
        <p>Hermetschloostrasse 77, 8048 Zurigo</p>
        <p>Email: <a href="mailto:cirano@tuttoitalia.ch" className="text-brand-green underline">cirano@tuttoitalia.ch</a></p>
        <p>Pubblicità: <a href="/pubblicita/" className="text-brand-green underline">richiedi un preventivo</a></p>
      </div>
    </div>
  )
}
