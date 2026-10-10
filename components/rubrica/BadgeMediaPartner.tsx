// Etichetta gialla arrotondata delle notizie su eventi di cui tuttoItalia e' Official Media Partner
// (stessi colori del bollino sulla scheda evento: testo scuro su giallo, leggibile in tema chiaro e scuro).
export default function BadgeMediaPartner({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block rounded-full bg-[#f7c948] px-2.5 py-1 font-sans text-[11px] font-bold uppercase leading-none tracking-wide text-[#3d2a00] ${className}`}>
      Official Media Partner
    </span>
  )
}

// Cornice gialla arrotondata con fondo crema (come la scheda evento Media Partner).
export const CORNICE_MEDIA_PARTNER =
  'rounded-2xl border-2 border-[#e2b72c] bg-[#fff8dc] dark:border-[#b8902a] dark:bg-[#2b2410]'
