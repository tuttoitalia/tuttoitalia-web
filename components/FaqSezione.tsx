import { schemaFaq, type Faq } from '@/lib/faq'
import { ldJson } from '@/lib/schema'

// Domande frequenti visibili + dati strutturati FAQPage (Google chiede che il testo
// dei dati strutturati sia anche leggibile nella pagina).
export default function FaqSezione({ faq, className = '', titolo = 'Domande frequenti', fisarmonica = false }: { faq: Faq[]; className?: string; titolo?: string; fisarmonica?: boolean }) {
  if (!faq.length) return null
  // Dentro il riquadro «Domande e voti» della scheda evento: domande a fisarmonica, la prima aperta
  if (fisarmonica) return (
    <div className={className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(schemaFaq(faq))} />
      {faq.map((f, i) => (
        <details key={f.d} open={i === 0} className="group border-t border-line first:border-t-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 sm:px-6 py-4 font-sans font-bold text-[15.5px] leading-snug text-ink [&::-webkit-details-marker]:hidden">
            {f.d}
            <span aria-hidden className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full border border-line text-[18px] font-medium transition-transform duration-200 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-[rgb(var(--bg))]">+</span>
          </summary>
          <p className="px-5 sm:px-6 pb-4 -mt-1 font-sans text-[15px] leading-[1.55] text-corpo">{f.r}</p>
        </details>
      ))}
    </div>
  )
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
