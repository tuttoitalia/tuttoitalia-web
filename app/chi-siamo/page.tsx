import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Chi siamo' }

export default function ChiSiamo() {
  return (
    <div className="container-tt py-10 max-w-3xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Chi siamo</h1></div>
      <div className="article-body">
        <p><strong>tuttoItalia.ch</strong> è il portale di riferimento per gli italiani in Svizzera: attualità, eventi, cultura, gastronomia, sport e servizi, in italiano, tedesco, francese e inglese.</p>
        <p>Siamo una media company italiana con sede a Zurigo. Raccontiamo l&apos;Italia in Svizzera e mettiamo in contatto la comunità italofona con eventi, imprese e opportunità del territorio.</p>
        <p>Editore: <strong>Tuttoitalia GmbH</strong>, Zurigo.</p>
      </div>
    </div>
  )
}
