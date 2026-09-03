// Va in: src/app/api/pubblico/reazioni/route.ts  (repo tuttoitalia-platform)
// GET  ?articolo=<slug>        → { su, giu }   (aggregato pollici articolo)
// POST ?articolo=&voto=su|giu  → incrementa    (dedup lato client)
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { cors } from '@/lib/commenti'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: cors(req.headers.get('origin')) })
}

export async function GET(req: NextRequest) {
  const h = cors(req.headers.get('origin'))
  const articolo = (req.nextUrl.searchParams.get('articolo') || '').trim()
  if (!articolo) return NextResponse.json({ error: 'articolo mancante' }, { status: 400, headers: h })
  const db = createAdminClient()
  const { data } = await db.from('reazioni_articolo').select('su, giu').eq('articolo', articolo).maybeSingle()
  return NextResponse.json({ su: data?.su || 0, giu: data?.giu || 0 }, { headers: h })
}

export async function POST(req: NextRequest) {
  const h = cors(req.headers.get('origin'))
  const articolo = (req.nextUrl.searchParams.get('articolo') || '').trim()
  const voto = req.nextUrl.searchParams.get('voto') === 'giu' ? 'giu' : 'su'
  if (!articolo) return NextResponse.json({ error: 'articolo mancante' }, { status: 400, headers: h })
  const db = createAdminClient()
  await db.rpc('reazione_articolo_add', { p_articolo: articolo, p_voto: voto })
  return NextResponse.json({ ok: true }, { headers: h })
}
