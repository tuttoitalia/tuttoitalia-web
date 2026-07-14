import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Chi siamo' }

export default function ChiSiamo() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 article-body">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Chi siamo</h1>
      <p><strong>tuttoItalia.ch</strong> è il portale di riferimento per gli italiani in Svizzera: attualità, eventi, cultura, gastronomia, sport e servizi, in italiano, tedesco, francese e inglese.</p>
      <p>Siamo una media company italiana con sede a Zurigo. Raccontiamo l&apos;Italia in Svizzera e mettiamo in contatto la comunità italofona con eventi, imprese e opportunità del territorio.</p>
      <p>Editore: <strong>Tuttoitalia GmbH</strong>, Zurigo.</p>
    </div>
  )
}
