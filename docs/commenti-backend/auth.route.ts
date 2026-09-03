// Va in: src/app/api/pubblico/auth/route.ts  (repo tuttoitalia-platform)
// Registrazione + login dei membri del sito. Ritorna un token firmato che il
// sito statico conserva e rimanda su Authorization: Bearer per commentare.
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { cors, hashPassword, verifyPassword, creaToken } from '@/lib/commenti'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: cors(req.headers.get('origin'), 'POST, OPTIONS') })
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  const h = cors(req.headers.get('origin'), 'POST, OPTIONS')
  const j = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: h })

  let body: { action?: string; email?: string; password?: string; nome?: string }
  try { body = await req.json() } catch { return j({ error: 'Richiesta non valida' }, 400) }

  const azione = body.action === 'register' ? 'register' : 'login'
  const email = (body.email || '').trim().toLowerCase()
  const password = body.password || ''
  const nome = (body.nome || '').trim()

  if (!EMAIL_RE.test(email)) return j({ error: 'Email non valida' }, 400)
  if (password.length < 8) return j({ error: 'La password deve avere almeno 8 caratteri' }, 400)

  const db = createAdminClient()

  if (azione === 'register') {
    if (nome.length < 2) return j({ error: 'Inserisci nome e cognome' }, 400)
    const { data: esiste } = await db.from('commenti_utenti').select('id').eq('email', email).maybeSingle()
    if (esiste) return j({ error: 'Esiste già un account con questa email. Accedi.' }, 409)
    const pass_hash = await hashPassword(password)
    const { data, error } = await db.from('commenti_utenti')
      .insert({ email, nome, pass_hash }).select('id, nome').single()
    if (error || !data) return j({ error: 'Registrazione non riuscita' }, 500)
    return j({ token: creaToken(data.id, data.nome), nome: data.nome })
  }

  // login
  const { data: u } = await db.from('commenti_utenti')
    .select('id, nome, pass_hash, bloccato').eq('email', email).maybeSingle()
  if (!u || u.bloccato) return j({ error: 'Email o password non corretti' }, 401)
  const ok = await verifyPassword(password, u.pass_hash)
  if (!ok) return j({ error: 'Email o password non corretti' }, 401)
  return j({ token: creaToken(u.id, u.nome), nome: u.nome })
}
