import { NextResponse, type NextRequest } from 'next/server'
import { env } from '@/lib/env'
import { safeEqual } from '@/lib/security'
import { serviceClient } from '@/lib/supabase/admin'
import { confirmIfPaid } from '@/lib/orders'
import type { Order } from '@/lib/types'

/**
 * QPay calls this URL when an invoice is paid. QPay doesn't sign callbacks, so:
 * 1. the URL contains a long secret only QPay knows (QPAY_CALLBACK_SECRET),
 * 2. the body is treated only as a hint: we ask QPay's payment/check API ourselves,
 * 3. the paid amount must equal the order total, otherwise the order is held for the admin.
 */
async function handle(req: NextRequest, ctx: RouteContext<'/api/payments/qpay/callback/[secret]'>) {
  const { secret } = await ctx.params
  if (!safeEqual(secret, env.qpay().callbackSecret)) return new NextResponse('Not found', { status: 404 })

  let invoiceId = req.nextUrl.searchParams.get('invoice_id') || req.nextUrl.searchParams.get('qpay_payment_id') || ''
  if (req.method === 'POST') {
    try {
      const body = (await req.json()) as { invoice_id?: string; object_id?: string }
      invoiceId = body.invoice_id || body.object_id || invoiceId
    } catch { /* empty or non-JSON body */ }
  }
  const orderNo = req.nextUrl.searchParams.get('order') || ''

  const db = serviceClient()
  let order: Order | null = null
  if (invoiceId) {
    const { data } = await db.from('payments').select('order:orders(*)').eq('provider', 'qpay').eq('provider_ref', invoiceId).maybeSingle()
    order = (data?.order as unknown as Order) ?? null
  }
  if (!order && orderNo) {
    const { data } = await db.from('orders').select('*').eq('order_no', orderNo).maybeSingle()
    order = (data as Order) ?? null
  }
  if (!order) return NextResponse.json({ ok: true }) // never reveal anything

  try {
    await confirmIfPaid(order, { force: true })
  } catch (e) {
    console.error('qpay callback', e)
    return new NextResponse('retry', { status: 500 }) // QPay retries on errors
  }
  return new NextResponse('SUCCESS', { status: 200 })
}

export const GET = handle
export const POST = handle
