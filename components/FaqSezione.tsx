import { schemaFaq, type Faq } from '@/lib/faq'
import { ldJson } from '@/lib/schema'

// Domande frequenti visibili + dati strutturati FAQPage (Google chiede che il testo
// dei dati strutturati sia anche leggibile nella pagina).
export default function FaqSezione({ faq, className = '', titolo = 'Domande frequenti' }: { faq: Faq[]; className?: string; titolo?: string }) {
  if (!faq.length) return null
  return (
    <section aria-labelledby="faq-titolo" className={className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(schemaFaq(faq))} />
      <div className="bordered-title"><h2 id="faq-titolo" className="bt-heading">{titolo}</h2></div>
      <dl className="max-w-[760px] divide-y divide-line">
        {faq.map(f => (
          <div key={f.d} className="py-4 first:pt-0">
            <dt className="font-sans font-semibold text-[17px] leading-[26px] text-ink">{f.d}</dt>
            <dd className="font-sans text-[16px] leading-[26px] text-corpo mt-1">{f.r}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
