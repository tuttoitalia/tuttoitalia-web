import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import ContattiForm from './ContattiForm'

const T: Record<Lang, {
  titolo: string; desc: string; telefono: string; email: string; paese: string
  pubbT: string; pubbP: string; pubbCta: string
}> = {
  it: { titolo: 'Scrivici', desc: 'Scriveteci per domande, per un’intervista o semplicemente per informarci sul vostro evento in programma in Svizzera.', telefono: 'Telefono', email: 'E-mail', paese: 'Svizzera', pubbT: 'Vuoi fare pubblicità?', pubbP: 'Raggiungi gli italiani in Svizzera con noi.', pubbCta: 'Richiedi un preventivo →' },
  de: { titolo: 'Schreib uns', desc: 'Schreiben Sie uns bei Fragen, für ein Interview oder einfach, um uns über Ihre geplante Veranstaltung in der Schweiz zu informieren.', telefono: 'Telefon', email: 'E-Mail', paese: 'Schweiz', pubbT: 'Möchtest du werben?', pubbP: 'Erreiche mit uns die Italiener in der Schweiz.', pubbCta: 'Angebot anfordern →' },
  fr: { titolo: 'Écrivez-nous', desc: 'Écrivez-nous pour toute question, pour une interview ou simplement pour nous informer de votre événement prévu en Suisse.', telefono: 'Téléphone', email: 'E-mail', paese: 'Suisse', pubbT: 'Envie de faire de la publicité ?', pubbP: 'Touchez les Italiens en Suisse avec nous.', pubbCta: 'Demander un devis →' },
  en: { titolo: 'Write to us', desc: 'Write to us with questions, for an interview, or simply to tell us about your upcoming event in Switzerland.', telefono: 'Phone', email: 'Email', paese: 'Switzerland', pubbT: 'Want to advertise?', pubbP: 'Reach Italians in Switzerland with us.', pubbCta: 'Request a quote →' },
}

export const CONTATTI_TITOLO = { it: T.it.titolo, de: T.de.titolo, fr: T.fr.titolo, en: T.en.titolo }

export default function Contatti({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  return (
    <div className="container-tt py-10 max-w-4xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{t.titolo}</h1></div>
      <p className="font-sans text-[16px] leading-6 text-corpo max-w-2xl mb-8">{t.desc}</p>

      <div className="grid lg:grid-cols-[1fr_.8fr] gap-10">
        <div>
          <ContattiForm lang={lang} />
        </div>
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-card p-6">
            <div className="font-cooper font-bold text-ink text-[16px] mb-1.5">Tuttoitalia GmbH</div>
            <p className="font-sans text-[15px] leading-6 text-corpo">Hermetschloostrasse 77<br />8048 Zürich · {t.paese}</p>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-3">{t.telefono}<br /><a href="tel:+41445063052" className="text-primary hover:underline">+41 (0)44 506 30 52</a></p>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-3">{t.email}<br /><a href="mailto:cirano@tuttoitalia.ch" className="text-primary hover:underline">cirano@tuttoitalia.ch</a></p>
          </div>
          <div className="rounded-xl border border-line bg-card p-6">
            <div className="font-cooper font-semibold text-ink text-[15px] mb-1">{t.pubbT}</div>
            <p className="font-sans text-[14px] leading-5 text-corpo mb-2">{t.pubbP}</p>
            <a href={`${HOME_HREF[lang]}pubblicita`} className="text-primary font-cooper font-semibold text-[14px] hover:underline">{t.pubbCta}</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
