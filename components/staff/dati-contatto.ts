// Telefono e IBAN dello staff: regole condivise da LavoraConNoi (profilo) e CandidaturaPassi.
// Le stesse regole sono anche nel gestionale (tuttoitalia-platform, src/lib/staff.ts), che
// ricontrolla e salva: qui servono per correggere e avvisare mentre la persona scrive.

// Telefono: +41 di default. «79 123 45 67» -> «+41 79 123 45 67»;
// «078 622 96 91» -> «+41 (0)78 622 96 91». I numeri esteri restano come scritti.
export function formattaTel(raw: string): string {
  const s = String(raw || '').trim()
  if (!s) return '+41 '
  let d = s.replace(/[^\d+]/g, '')
  if (d.startsWith('00')) d = '+' + d.slice(2)
  if (d.startsWith('+') && !d.startsWith('+41')) return s.replace(/\s+/g, ' ')
  let resto = d.startsWith('+41') ? d.slice(3) : d.replace(/\+/g, '')
  let zero = false
  if (resto.startsWith('0')) { zero = true; resto = resto.slice(1) }
  resto = resto.slice(0, 9)
  const g = [resto.slice(0, 2), resto.slice(2, 5), resto.slice(5, 7), resto.slice(7, 9)].filter(Boolean).join(' ')
  return `+41 ${zero ? '(0)' : ''}${g}`
}

// Numero completo: 9 cifre dopo +41 (o un numero estero di almeno 8 cifre)
export function telCompleto(v: string): boolean {
  const s = String(v || '').replace(/\(0\)/, '')
  const d = s.replace(/\D/g, '')
  if (s.trim().startsWith('+') && !s.trim().startsWith('+41')) return d.length >= 8
  return d.startsWith('41') ? d.length === 11 : d.length >= 9
}

// Solo il prefisso: campo vuoto
export const telVuoto = (v: string) => String(v || '').replace(/\D/g, '') === '41' || !String(v || '').trim()

// Gestore di input che formatta mentre si scrive, ma lascia cancellare liberamente
export function suInputTel(nuovo: string, prima: string): string {
  if (nuovo.length > prima.length || !nuovo.trim().startsWith('+')) return formattaTel(nuovo)
  return nuovo
}

// Numero AVS / AHV: 13 cifre che iniziano con 756, ultima cifra di controllo (come nel gestionale)
export function avsValido(v: string): boolean {
  const d = String(v || '').replace(/D/g, '')
  if (!/^756d{10}$/.test(d)) return false
  let somma = 0
  for (let i = 0; i < 12; i++) somma += Number(d[i]) * (i % 2 === 0 ? 1 : 3)
  return (10 - (somma % 10)) % 10 === Number(d[12])
}
export const avsAGruppi = (v: string) => { const d = String(v || '').replace(/D/g, ''); return d.length === 13 ? `${d.slice(0, 3)}.${d.slice(3, 7)}.${d.slice(7, 11)}.${d.slice(11)}` : v }

// IBAN: solo lettere e cifre (anche spazi invisibili copiati dall'app della banca), «IBAN» davanti tolto
export const ibanPulito = (v: string) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^IBAN/, '')

// Controllo ufficiale dell'IBAN (ISO 13616, modulo 97)
export function ibanValido(v: string): boolean {
  const s = ibanPulito(v)
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false
  if ((s.startsWith('CH') || s.startsWith('LI')) && s.length !== 21) return false
  let resto = 0
  for (const c of (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, x => String(x.charCodeAt(0) - 55))) resto = (resto * 10 + Number(c)) % 97
  return resto === 1
}

export const ibanAGruppi = (v: string) => ibanPulito(v).replace(/(.{4})/g, '$1 ').trim()
// Nel riepilogo del profilo: paese, controllo e ultime 4 cifre (CH23 •••• 8664)
// IBAN mentre si scrive: spazio ogni 4 caratteri (CH00 0123 4567 ...), il cursore resta dov'era (18.11.2026)
function suInputGruppi(el: HTMLInputElement, pulisci: (v: string) => string, max: number, gruppi: (s: string) => string): string {
  const v = el.value
  const pos = el.selectionStart ?? v.length
  const n = pulisci(v.slice(0, pos)).length
  const s = pulisci(v).slice(0, max)
  const out = gruppi(s)
  // il cursore va subito dopo l'n-esimo carattere vero, separatori esclusi
  let caret = 0, visti = 0
  while (caret < out.length && visti < n) { if (/[A-Z0-9]/.test(out[caret])) visti++; caret++ }
  if (v.length !== pos) requestAnimationFrame(() => { try { if (document.activeElement === el) el.setSelectionRange(caret, caret) } catch { /* niente */ } })
  return out
}
export const suInputIban = (el: HTMLInputElement) => suInputGruppi(el, ibanPulito, 34, s => s.replace(/(.{4})/g, '$1 ').trim())

// AVS mentre si scrive: 756.1234.5678.97, i puntini li mette il campo
const avsCifre = (v: string) => String(v || '').replace(/\D/g, '')
export const suInputAvs = (el: HTMLInputElement) => suInputGruppi(el, avsCifre, 13, d =>
  [d.slice(0, 3), d.slice(3, 7), d.slice(7, 11), d.slice(11, 13)].filter(Boolean).join('.'))

export const ibanCoperto = (v: string) => { const s = ibanPulito(v); return `${s.slice(0, 4)} •••• ${s.slice(-4)}` }

// Sembra un cellulare svizzero (per avvisare chi lo scrive nel campo IBAN)
export const sembraTelefono = (v: string) => /^(\+41|0041|0)?\s?\(?0?\)?\s?7\d[\s\d]{7,}$/.test(String(v).trim())
