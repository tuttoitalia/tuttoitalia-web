import { imgProps, imgW } from '@/lib/img'
import { stileFotoCentrata } from '@/lib/foto-focus'
import type { FotoScheda } from '@/lib/evento-vista'
import type { Lang } from '@/lib/i18n'
import { partiDataEv, nomeCitta } from '@/lib/eventi-i18n'

// Foto in testa alla scheda, nella proporzione di Base44 (circa 2:1 su schermo largo,
// un po' piu' alta su telefono). Tre casi, scelti da fotoScheda():
//  - piena: foto d'artista grande abbastanza, ritaglio 2:1 ancorato verso l'alto (i volti);
//  - contenuta: una sola foto piccola (anteprime di biglietteria 222x222): ingrandirla a
//    tutta larghezza la sgranerebbe, quindi si mostra intera su un suo sfondo sfocato;
//  - locandina: nessuna foto d'artista ma una locandina verticale. Non si ritaglia mai in un
//    banner orizzontale: si mostra intera come la contenuta;
//  - grafica: nessuna foto di nessun tipo: riquadro scuro con la data in grande. Il
//    titolo resta solo nell'h1 sotto.
// Testata a tutta larghezza (ottobre 2026): su schermo largo 5:2, se no la foto riempirebbe lo schermo.
const CORNICE = 'relative overflow-hidden aspect-[4/3] sm:aspect-[2/1] lg:aspect-[5/2]'

export default function FotoTesta({ titolo, data, citta, foto, lang = 'it' }: {
  lang?: Lang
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
        <img {...imgProps(h.src, '(min-width: 1320px) 1290px, 100vw', [480, 640, 960, 1200, 1600])}
          alt={titolo} fetchPriority="high"
          // Senza dati sui volti la parte alta della foto: li' stanno le teste.
          // posizione scelta nel gestionale: telefono (mx, my) sotto i 640 px, computer (x, y) sopra (17.11.2026)
          style={h.pos ? ({ '--pd': `${h.pos.x}% ${h.pos.y}%`, '--pm': `${h.pos.mx ?? h.pos.x}% ${h.pos.my ?? h.pos.y}%` } as React.CSSProperties) : (stileFotoCentrata(h.focus, 2) ?? { objectPosition: '50% 22%' })}
          className={`absolute inset-0 w-full h-full object-cover ${h.pos ? '[object-position:var(--pm)] sm:[object-position:var(--pd)]' : ''}`} />
      </div>
    )
  }

  // Foto intera su sfondo sfocato: foto piccola (contenuta) oppure, senza foto d'artista,
  // la locandina verticale. Mai la data in grande al posto di una foto che c'e'
  // (richiesta dell'utente, 11.10.2026: "voglio la foto").
  const intera = h ? h.src : foto.poster?.src
  if (intera) {
    return (
      <div className={`${CORNICE} bg-night`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgW(intera, 320)} alt="" aria-hidden loading="eager" className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" />
        <div className="absolute inset-0 bg-black/25" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(intera, '(min-width: 640px) 420px, 80vw', [320, 480, 640])}
          alt={titolo} fetchPriority="high"
          className="absolute inset-0 m-auto h-[82%] w-auto max-w-[86%] object-contain rounded-md shadow-[0_10px_40px_rgba(0,0,0,.55)]" />
      </div>
    )
  }

  const p = partiDataEv(data, lang)
  return (
    <div className="relative overflow-hidden aspect-[16/9] sm:aspect-[3/1] lg:aspect-[4/1] bg-night">
      <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/25 to-black/55" aria-hidden />
      {p && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6" aria-hidden>
          <span className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-[.28em] text-white/80">{p.nomeGiorno}</span>
          <span className="font-cooper font-bold text-[64px] sm:text-[84px] leading-[.95] mt-1">{p.giorno}</span>
          <span className="font-cooper font-semibold text-[18px] sm:text-[22px] uppercase tracking-[.14em] mt-1">{p.nomeMese} {p.anno}</span>
          {citta && <span className="mt-3 text-[14px] sm:text-[16px] text-white/85">{nomeCitta(citta, lang)}</span>}
        </div>
      )}
    </div>
  )
}
