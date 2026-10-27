import Link from '@/components/Link'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { bandieraSrc } from '@/lib/bandiere'
import { nomeCitta, nomePaese, TE } from '@/lib/eventi-i18n'
import { IcPin, IcFreccia, IcEsterno } from './Icone'
import { TS } from './testi-scheda'

// Sezione «Il luogo»: sala, indirizzo, cartina e indicazioni stradali.
// La cartina e' un mosaico statico delle stesse tessere grigie della cartina di /eventi
// (scelta di Cirano, 20.10.2026): niente script, niente iframe che su telefono cattura lo
// scorrimento della pagina. Tutta la cartina e' un link a Google Maps.
const Z = 15
const TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile'

function tessere(lat: number, lng: number) {
  const n = 2 ** Z
  const x = ((lng + 180) / 360) * n
  const r = (lat * Math.PI) / 180
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n
  const tx = Math.floor(x), ty = Math.floor(y)
  // posizione del punto dentro la tessera centrale, in pixel
  const px = (x - tx) * 256, py = (y - ty) * 256
  const out: { url: string; left: number; top: number }[] = []
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      out.push({ url: `${TILE}/${Z}/${ty + dy}/${tx + dx}`, left: dx * 256 - px, top: dy * 256 - py })
    }
  }
  return out
}

export default function LuogoEvento({ e, lang, mappa, cittaHref }: { e: Evento; lang: Lang; mappa: string | null; cittaHref: string | null }) {
  const s = TS[lang]
  const t = TE[lang]
  const citta = nomeCitta(e.city, lang)
  const paese = nomePaese(e.country, lang)
  const bandiera = bandieraSrc(e.country)
  if (!e.venue && !e.address && !citta) return null
  const dest = e.lat && e.lng ? `${e.lat},${e.lng}` : [e.venue, e.address, e.city, e.country].filter(Boolean).join(', ')
  const percorso = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`
  const nome = e.venue || citta || ''

  return (
    <section id="luogo" aria-labelledby="ev-luogo-titolo" className="scroll-mt-[calc(var(--hdr-h,64px)+76px)]">
      <h2 id="ev-luogo-titolo" className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em]">{s.ilLuogo}</h2>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {e.lat && e.lng && (
          <a href={mappa || percorso} target="_blank" rel="noopener noreferrer" aria-label={`${s.mappaDi(nome)}. ${s.apriMappaGrande}`}
            className="group relative block h-[210px] sm:h-[260px] overflow-hidden bg-line">
            <span className="absolute left-1/2 top-1/2" aria-hidden>
              {tessere(e.lat, e.lng).map(x => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={x.url} src={x.url} alt="" width={256} height={256} loading="lazy" decoding="async"
                  className="absolute max-w-none w-[256px] h-[256px] dark:brightness-[.8] dark:contrast-[1.1]" style={{ left: x.left, top: x.top }} />
              ))}
            </span>
            {/* spillo al centro esatto del luogo */}
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-[#c8102e] drop-shadow-[0_4px_6px_rgba(0,0,0,.35)]" aria-hidden>
              <svg width="38" height="46" viewBox="0 0 24 29"><path fill="currentColor" d="M12 0C5.4 0 0 5.2 0 11.7 0 20.2 12 29 12 29s12-8.8 12-17.3C24 5.2 18.6 0 12 0z" /><circle cx="12" cy="11.5" r="4.6" fill="#fff" /></svg>
            </span>
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 font-sans font-bold text-[13px] text-[#131313] shadow group-hover:bg-white">
              {s.apriMappaGrande} <IcEsterno size={13} />
            </span>
            <span className="absolute left-2 bottom-1 font-sans text-[10px] text-[#444]/80">© Esri</span>
          </a>
        )}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex gap-3 min-w-0 flex-1">
            <span className="ev-cerchio" aria-hidden><IcPin /></span>
            <div className="min-w-0">
              {e.venue && <p className="font-sans font-extrabold text-[18px] leading-6 text-ink">{e.venue}</p>}
              {e.address && <p className="font-sans text-[15px] leading-[22px] text-corpo">{e.address}</p>}
              {(citta || paese) && (
                <p className="mt-0.5 inline-flex items-center gap-2 font-sans text-[15px] leading-[22px] text-corpo">
                  {bandiera && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={bandiera} alt="" width={18} height={13} className="w-[18px] h-[13px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
                  )}
                  {[citta, paese].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
          <a href={percorso} target="_blank" rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-full bg-ink text-[rgb(var(--bg))] font-sans font-bold text-[15px] hover:opacity-90">
            {s.indicazioni} <IcFreccia size={16} />
          </a>
        </div>
      </div>
      {cittaHref && citta && (
        <Link href={cittaHref} className="ev-link mt-4 inline-flex items-center gap-1.5 font-sans text-[15px] font-semibold">
          {t.tuttiA(citta)} <IcFreccia size={16} />
        </Link>
      )}
    </section>
  )
}
