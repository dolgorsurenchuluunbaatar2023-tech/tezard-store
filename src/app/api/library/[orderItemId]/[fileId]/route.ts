import { NextResponse, type NextRequest } from 'next/server'
import { serviceClient } from '@/lib/supabase/admin'
import { getUser, userClient } from '@/lib/supabase/server'
import { ipHash, rateLimit } from '@/lib/security'

/** My Downloads: signed-in buyers re-download anything they own (rate limited per account). */
export async function GET(req: NextRequest, ctx: RouteContext<'/api/library/[orderItemId]/[fileId]'>) {
  const { orderItemId, fileId } = await ctx.params
  const user = await getUser()
  if (!user) return NextResponse.redirect(new URL('/account/sign-in', req.url), 303)
  if (!(await rateLimit('library', 40, 3600, user.id))) return new NextResponse('Too many downloads, try again later.', { status: 429 })

  // RLS on order_items only returns rows from this user's own orders
  const supabase = await userClient()
  const { data: item } = await supabase.from('order_items').select('id, product_id, order:orders(status)').eq('id', orderItemId).maybeSingle()
  if (!item || (item.order as unknown as { status: string })?.status !== 'paid') return new NextResponse('Not found', { status: 404 })

  const db = serviceClient()
  const { data: file } = await db.from('product_files').select('id, storage_path, file_name').eq('id', fileId).eq('product_id', item.product_id).maybeSingle()
  if (!file) return new NextResponse('Not found', { status: 404 })
  const { data: signed, error } = await db.storage.from('product-files').createSignedUrl(file.storage_path, 60, { download: file.file_name })
  if (error || !signed) return new NextResponse('File unavailable, please contact us.', { status: 500 })
  await db.from('download_events').insert({ product_file_id: file.id, user_id: user.id, ip_hash: await ipHash(), user_agent: req.headers.get('user-agent')?.slice(0, 200) ?? null })
  return NextResponse.redirect(signed.signedUrl, { status: 303, headers: { 'Cache-Control': 'no-store' } })
}
