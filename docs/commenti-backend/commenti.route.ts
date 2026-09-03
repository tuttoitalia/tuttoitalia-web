// Va in: src/app/api/pubblico/commenti/route.ts  (repo tuttoitalia-platform)
// GET  ?articolo=<slug>              → { spunto, commenti[] } (solo approvati)
// POST { articolo, testo, parent_id } → nuovo commento (richiede Bearer token)
// POST ?action=reazione&id=&voto=su|giu → pollice su un commento
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { cors, leggiToken, bearer } from '@/lib/commenti'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: cors(req.headers.get('origin')) })
}

function dataBreve(iso: string): string {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export async function GET(req: NextRequest) {
  const h = cors(req.headers.get('origin'))
  const articolo = (req.nextUrl.searchParams.get('articolo') || '').trim()
  if (!articolo) return NextResponse.json({ error: 'articolo mancante' }, { status: 400, headers: h })

  const db = createAdminClient()
  const [{ data: spuntoRow }, { data: righe }] = await Promise.all([
    db.from('commenti_spunti').select('testo').eq('articolo', articolo).maybeSingle(),
    db.from('commenti').select('id, nome, testo, parent_id, su, giu, redazione, created_at')
      .eq('articolo', articolo).eq('approvato', true).order('created_at', { ascending: true }),
  ])

  const commenti = (righe || []).map(r => ({
    id: r.id, nome: r.nome, testo: r.testo, parent_id: r.parent_id,
    su: r.su, giu: r.giu, redazione: r.redazione, data: dataBreve(r.created_at),
  }))
  return NextResponse.json({ spunto: spuntoRow?.testo || null, commenti }, { headers: h })
}

export async function POST(req: NextRequest) {
  const h = cors(req.headers.get('origin'))
  const j = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: h })
  const db = createAdminClient()

  // Reazione (pollice) su un commento: senza login, dedup lato client.
  const action = req.nextUrl.searchParams.get('action')
  if (action === 'reazione') {
    const id = req.nextUrl.searchParams.get('id') || ''
    const voto = req.nextUrl.searchParams.get('voto') === 'giu' ? 'giu' : 'su'
    if (!id) return j({ error: 'id mancante' }, 400)
    await db.rpc('reazione_commento_add', { p_id: id, p_voto: voto })
    return j({ ok: true })
  }

  // Nuovo commento: richiede token membro.
  const membro = leggiToken(bearer(req))
  if (!membro) return j({ error: 'Devi accedere per commentare' }, 401)

  let body: { articolo?: string; testo?: string; parent_id?: string | null }
  try { body = await req.json() } catch { return j({ error: 'Richiesta non valida' }, 400) }

  const articolo = (body.articolo || '').trim()
  const testo = (body.testo || '').trim()
  const parent_id = body.parent_id || null
  if (!articolo) return j({ error: 'articolo mancante' }, 400)
  if (testo.length < 2) return j({ error: 'Commento troppo corto' }, 400)
  if (testo.length > 2000) return j({ error: 'Commento troppo lungo (max 2000)' }, 400)

  const { data, error } = await db.from('commenti').insert({
    articolo, utente_id: membro.uid, nome: membro.nome, testo, parent_id, approvato: true,
  }).select('id, nome, testo, parent_id, su, giu, redazione, created_at').single()
  if (error || !data) return j({ error: 'Pubblicazione non riuscita' }, 500)

  return j({
    id: data.id, nome: data.nome, testo: data.testo, parent_id: data.parent_id,
    su: data.su, giu: data.giu, redazione: data.redazione, data: dataBreve(data.created_at),
  })
}
