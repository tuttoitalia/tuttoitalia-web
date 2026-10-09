// Icone della scheda evento: tratto 2, angoli tondi, come quelle del resto del sito.
// Tutte decorative (aria-hidden): il significato lo porta sempre il testo accanto.
type P = { size?: number; className?: string }
const base = (size: number) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const,
})

export const IcCalendario = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>
)
export const IcPin = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
)
export const IcOrologio = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
)
export const IcTag = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.8 7.8a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0l-7.8-7.8a1 1 0 0 1-.2-.8z" /><circle cx="8" cy="8" r="1.3" /></svg>
)
export const IcBiglietto = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 9V7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V9a3 3 0 0 0 0 6v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V15a3 3 0 0 0 0-6z" /><path d="M14 6v12" strokeDasharray="2 2.5" /></svg>
)
export const IcPercorso = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8" /></svg>
)
export const IcFreccia = ({ size = 18, className, verso = 'destra' }: P & { verso?: 'destra' | 'sinistra' }) => (
  <svg {...base(size)} className={className}>{verso === 'destra' ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="M19 12H5M11 6l-6 6 6 6" />}</svg>
)
export const IcChevron = ({ size = 28, className, verso = 'destra' }: P & { verso?: 'destra' | 'sinistra' }) => (
  <svg {...base(size)} className={className}>{verso === 'destra' ? <path d="m9 18 6-6-6-6" /> : <path d="m15 18-6-6 6-6" />}</svg>
)
export const IcChiudi = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M18 6 6 18M6 6l12 12" /></svg>
)
export const IcZoom = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.9-4.9M10.5 8v5M8 10.5h5" /></svg>
)
export const IcEsterno = ({ size = 14, className }: P) => (
  <svg {...base(size)} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></svg>
)
