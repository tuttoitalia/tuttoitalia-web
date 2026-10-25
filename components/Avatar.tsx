// Foto profilo di un membro, oppure le iniziali su un cerchio colorato, con il puntino dello stato:
// verde = online, arancione = online fino a poco fa (lib/presenza.ts). Cirano, 25.10.2026.
import type { Stato } from '@/lib/presenza'

const COLORI = ['#0a7343', '#1f4e79', '#7c3aed', '#be185d', '#b45309', '#0369a1', '#4d7c0f', '#9f1239']
const colore = (s: string) => COLORI[[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORI.length]
export const inizialiDi = (nome: string) => nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]!.toUpperCase()).join('') || '?'

export default function Avatar({ nome, foto, stato, size = 36, anello = false, titolo }: {
  nome: string; foto?: string | null; stato?: Stato; size?: number; anello?: boolean; titolo?: string
}) {
  const punto = Math.max(9, Math.round(size * 0.3))
  return (
    <span className={`relative inline-block flex-none rounded-full ${anello ? 'p-[2px] ring-2 ring-[#0a7343]' : ''}`} style={{ width: size, height: size }} title={titolo}>
      {foto
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={foto} alt="" width={size} height={size} className="block h-full w-full rounded-full object-cover" loading="lazy" />
        : <span className="grid h-full w-full place-items-center rounded-full font-sans font-bold text-white" style={{ background: colore(nome || '?'), fontSize: Math.round(size * 0.36) }} aria-hidden>{inizialiDi(nome || '?')}</span>}
      {stato && (
        <span className={`absolute rounded-full border-2 border-[rgb(var(--bg))] ${stato === 'online' ? 'bg-[#16a34a]' : 'bg-[#f59e0b]'}`}
          style={{ width: punto, height: punto, right: anello ? -2 : -1, bottom: anello ? -2 : -1 }} aria-hidden />
      )}
    </span>
  )
}
