import { UI, type Lang } from '@/lib/i18n'

// House banner animato "Veneziana" (Cirano, 02.11.2026): sostituisce il riquadro statico
// "La tua pubblicita' qui" quando uno spazio non ha campagna ne' segnaposto. Nasce tutto verde
// con il logo ufficiale su una targa bianca; le lamelle oblique si aprono alternate in su e in
// giu' e scoprono lo staff in strada con il messaggio per gli inserzionisti, poi si richiudono.
// Solo CSS (globals.css, .ven): niente script, gira anche nel sito statico. Le misure seguono
// lo spazio (container query): da 600 px in su fascia larga, sotto riquadro.
// Chi ha attivato la riduzione del movimento vede la fase verde ferma.

const MARCHIO: Record<Lang, { titolo: string; testo: string }> = {
  it: { titolo: 'Il tuo marchio', testo: 'davanti alla comunità italiana in Svizzera' },
  de: { titolo: 'Ihre Marke', testo: 'vor der italienischen Community der Schweiz' },
  fr: { titolo: 'Votre marque', testo: 'devant la communauté italienne de Suisse' },
  en: { titolo: 'Your brand', testo: 'in front of the Italian community in Switzerland' },
}

const LOGO = '/img/pubblicita/logo-tuttoitalia.webp'
const FOTO = '/img/pubblicita/staff-volantini.webp'
// 10 lamelle: da -1 (copre l'angolo in alto a sinistra) a 8; sul telefono ne servono 6
const LAME = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8]

export default function BannerVeneziana({ lang, href, className = '' }: { lang: string; href: string; className?: string }) {
  const t = UI[lang as Lang] || UI.it
  const m = MARCHIO[lang as Lang] || MARCHIO.it
  return (
    <a href={href} className={`ven ${className}`} aria-label={`${t.adQui}. ${t.adSub}. ${t.adCta}`}>
      <span className="ven-in" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ven-foto" src={FOTO} alt="" loading="lazy" decoding="async" />
        <span className="ven-foto-msg">
          <span className="ven-targa ven-targa-piccola">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="" />
          </span>
          <span className="ven-num">{m.titolo}</span>
          <span className="ven-riga-cta">
            <span className="ven-sub">{m.testo}</span>
            <span className="ven-cta">{t.adCta}</span>
          </span>
        </span>
        <span className="ven-lame">
          {LAME.map(i => <i key={i} className="ven-lama" style={{ ['--i' as string]: i } as React.CSSProperties} />)}
        </span>
        <span className="ven-verde">
          <span className="ven-targa">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="" />
          </span>
          <span className="ven-riga">
            <span className="ven-tit">{t.adQui}</span>
            <span className="ven-sub">{t.adSub}</span>
          </span>
        </span>
      </span>
    </a>
  )
}
