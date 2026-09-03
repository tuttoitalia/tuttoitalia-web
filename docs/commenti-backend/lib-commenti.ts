// Va in: src/lib/commenti.ts  (repo tuttoitalia-platform)
// Helper per gli endpoint pubblici dei commenti: CORS, token firmato (HMAC),
// hash password con scrypt nativo di Node (nessuna dipendenza esterna).
import { scrypt, randomBytes, timingSafeEqual, createHmac } from 'node:crypto'
import { promisify } from 'node:util'

const scryptA = promisify(scrypt)
const SEGRETO = process.env.COMMENTI_JWT_SECRET || ''
const GIORNI = 30

const ORIGINI_OK = [
  'https://www.tuttoitalia.ch',
  'https://tuttoitalia.ch',
  'https://anteprima.tuttoitalia.ch',
  'http://localhost:3000',
  'http://localhost:3007',
]

export function cors(origin: string | null, methods = 'GET, POST, OPTIONS') {
  const allow = origin && ORIGINI_OK.includes(origin) ? origin : 'https://www.tuttoitalia.ch'
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
    'Cache-Control': 'no-store',
  } as Record<string, string>
}

// ── password (scrypt) ──
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16)
  const dk = (await scryptA(pw, salt, 64)) as Buffer
  return salt.toString('hex') + ':' + dk.toString('hex')
}
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [s, h] = (stored || '').split(':')
  if (!s || !h) return false
  const dk = (await scryptA(pw, Buffer.from(s, 'hex'), 64)) as Buffer
  const hb = Buffer.from(h, 'hex')
  return hb.length === dk.length && timingSafeEqual(hb, dk)
}

// ── token firmato: base64url(payload).base64url(hmac) ──
type Payload = { uid: string; nome: string; exp: number }
export function creaToken(uid: string, nome: string): string {
  const payload: Payload = { uid, nome, exp: Date.now() + GIORNI * 864e5 }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = createHmac('sha256', SEGRETO).update(body).digest('base64url')
  return body + '.' + sig
}
export function leggiToken(token: string | null): Payload | null {
  if (!token || !SEGRETO) return null
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const atteso = createHmac('sha256', SEGRETO).update(body).digest('base64url')
  const a = Buffer.from(sig), b = Buffer.from(atteso)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as Payload
    if (!p.uid || !p.exp || p.exp < Date.now()) return null
    return p
  } catch { return null }
}
export function bearer(req: Request): string | null {
  const h = req.headers.get('authorization') || ''
  return h.startsWith('Bearer ') ? h.slice(7) : null
}
