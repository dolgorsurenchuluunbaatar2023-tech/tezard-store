import { NextResponse, type NextRequest } from 'next/server'
import { canView, confirmIfPaid, getOrderByNo, isPayWindowOver } from '@/lib/orders'
import { rateLimit } from '@/lib/security'
import { getUser } from '@/lib/supabase/server'

/** Polled by the payment page every few seconds. */
export async function GET(req: NextRequest, ctx: RouteContext<'/api/orders/[orderNo]/status'>) {
  const { orderNo } = await ctx.params
  const token = req.nextUrl.searchParams.get('t')
  if (!(await rateLimit('status', 60, 60))) return NextResponse.json({ status: 'pending' }, { status: 429 })
  const order = await getOrderByNo(orderNo)
  if (!order || !canView(order, token, await getUser())) return NextResponse.json({ status: 'unknown' }, { status: 404 })
  let status = order.status
  if (status === 'pending') {
    try { status = await confirmIfPaid(order) } catch (e) { console.error('status check', e) }
    if (status === 'pending' && isPayWindowOver(order)) status = 'expired'
  }
  return NextResponse.json({ status }, { headers: { 'Cache-Control': 'no-store' } })
}
