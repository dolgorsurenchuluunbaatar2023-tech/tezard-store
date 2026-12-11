import { NextResponse, type NextRequest } from 'next/server'
import { serviceClient } from '@/lib/supabase/admin'
import { getUser } from '@/lib/supabase/server'
import { canView } from '@/lib/orders'
import { ipHash, rateLimit } from '@/lib/security'
import type { Order } from '@/lib/types'

/**
 * Hands out a file. Checks the buyer's link secret (or login), the grant's 24h expiry and 5-download limit,
 * and a per-IP rate limit, then redirects to a 60-second signed URL from the PRIVATE bucket.
 * The real storage address never appears on any page.
 */
export async function GET(req: NextRequest, ctx: RouteContext<'/api/download/[grantId]'>) {
  const { grantId } = await ctx.params
  const token = req.nextUrl.searchParams.get('t')
  const back = req.nextUrl.searchParams.get('back') || '/'
  const fail = (reason: string) => NextResponse.redirect(new URL(`${back.startsWith('/') ? back : '/'}${back.includes('?') ? '&' : '?'}${token ? `t=${encodeURIComponent(token)}&` : ''}dl=${reason}`, req.url), 303)

  if (!/^[0-9a-f-]{36}$/.test(grantId)) return new NextResponse('Not found', { status: 404 })
  if (!(await rateLimit('download', 30, 600))) return fail('rate')

  const db = serviceClient()
  const { data: grant } = await db
    .from('download_grants')
    .select('id, expires_at, download_count, max_downloads, item:order_items(order:orders(*))')
    .eq('id', grantId).maybeSingle()
  const order = (grant?.item as unknown as { order: Order } | null)?.order
  if (!grant || !order) return new NextResponse('Not found', { status: 404 })
  if (order.status !== 'paid' || !canView(order, token, await getUser())) return new NextResponse('Forbidden', { status: 403 })

  const { data: rows } = await db.rpc('use_download_grant', { p_grant_id: grantId })
  const file = (rows as { storage_path: string; file_name: string; product_file_id: string }[] | null)?.[0]
  if (!file) return fail(new Date(grant.expires_at) < new Date() ? 'expired' : 'used')

  const { data: signed, error } = await db.storage.from('product-files').createSignedUrl(file.storage_path, 60, { download: file.file_name })
  if (error || !signed) {
    console.error('signed url', error?.message)
    await db.from('download_grants').update({ download_count: grant.download_count }).eq('id', grantId) // give the try back
    return fail('error')
  }
  await db.from('download_events').insert({
    grant_id: grantId, product_file_id: file.product_file_id, ip_hash: await ipHash(), user_agent: req.headers.get('user-agent')?.slice(0, 200) ?? null,
  })
  return NextResponse.redirect(signed.signedUrl, { status: 303, headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } })
}
