import { imgProps, imgW } from '@/lib/img'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { partiData, type FotoScheda } from '@/lib/evento-vista'

// Foto in testa alla scheda, nella proporzione di Base44 (circa 2:1 su schermo largo,
// un po' piu' alta su telefono). Tre casi, scelti da fotoScheda():
//  - piena: foto d'artista grande abbastanza, ritaglio 2:1 ancorato verso l'alto (i volti);
//  - contenuta: una sola foto piccola (anteprime di biglietteria 222x222): ingrandirla a
//    tutta larghezza la sgranerebbe, quindi si mostra intera su un suo sfondo sfocato;
//  - grafica: nessuna foto d'artista. Una locandina verticale non si ritaglia mai in un
//    banner orizzontale: si usa un riquadro con la data in grande (sfondo sfocato della
//    locandina se c'e', altrimenti scuro). Il titolo resta solo nell'h1 sotto.
const CORNICE = 'relative overflow-hidden aspect-[4/3] sm:aspect-[2/1]'

export default function FotoTesta({ titolo, data, citta, foto }: {
  titolo: string
  data: string | null
  citta: string | null
  foto: FotoScheda
}) {
  const h = foto.header

  if (h && h.modo === 'piena') {
    return (
      <div className={`${CORNICE} bg-line`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(h.src, '(min-width: 1280px) 860px, (min-width: 1024px) 66vw, 100vw', [480, 640, 960, 1200, 1600])}
          alt={titolo} fetchPriority="high"
          // Senza dati sui volti la parte alta della foto: li' stanno le teste.
          style={stileFotoCentrata(h.focus, 2) ?? { objectPosition: '50% 22%' }}
          className="absolute inset-0 w-full h-full object-cover" />
      </div>
    )
  }

  if (h) {
    return (
      <div className={`${CORNICE} bg-night`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgW(h.src, 320)} alt="" aria-hidden loading="eager" className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" />
        <div className="absolute inset-0 bg-black/25" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(h.src, '(min-width: 640px) 420px, 80vw', [320, 480, 640])}
          alt={titolo} fetchPriority="high"
          className="absolute inset-0 m-auto h-[82%] w-auto max-w-[86%] object-contain rounded-md shadow-[0_10px_40px_rgba(0,0,0,.55)]" />
      </div>
    )
  }

  const p = partiData(data)
  return (
    <div className="relative overflow-hidden aspect-[16/9] sm:aspect-[3/1] bg-night">
      {foto.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgW(foto.poster.src, 320)} alt="" aria-hidden loading="eager" className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-80" />
      )}
      <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/25 to-black/55" aria-hidden />
      {p && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6" aria-hidden>
          <span className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-[.28em] text-white/80">{p.nomeGiorno}</span>
          <span className="font-cooper font-bold text-[64px] sm:text-[84px] leading-[.95] mt-1">{p.giorno}</span>
          <span className="font-cooper font-semibold text-[18px] sm:text-[22px] uppercase tracking-[.14em] mt-1">{p.nomeMese} {p.anno}</span>
          {citta && <span className="mt-3 text-[14px] sm:text-[16px] text-white/85">{citta}</span>}
        </div>
      )}
    </div>
  )
}
