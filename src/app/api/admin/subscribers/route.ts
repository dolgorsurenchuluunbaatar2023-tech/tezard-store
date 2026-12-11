import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'

/** CSV export of newsletter subscribers for Mailchimp, Facebook custom audiences, etc. */
export async function GET() {
  let db
  try { ({ db } = await requireAdmin()) } catch { return new NextResponse('Forbidden', { status: 403 }) }
  const { data } = await db.from('subscribers').select('email, locale, source, consent_at').is('unsubscribed_at', null).order('consent_at')
  const esc = (s: string) => `"${String(s ?? '').replace(/"/g, '""')}"`
  const csv = ['email,locale,source,consent_at', ...(data ?? []).map((r) => [r.email, r.locale, r.source, r.consent_at].map(esc).join(','))].join('\n')
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="tezard-subscribers.csv"', 'Cache-Control': 'no-store' } })
}
