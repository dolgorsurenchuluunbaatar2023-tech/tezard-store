import 'server-only'
import { serviceClient } from './supabase/admin'
import { priceCart, type PriceItem } from './pricing'
import { getProvider } from './payments/registry'
import type { PaymentStart } from './payments/types'
import { hashToken, newAccessToken, tokenMatches } from './security'
import { sendOrderPaidEmail, sendTransferInstructions, sendAdminNotice } from './email'
import type { Bundle, DiscountCode, Order } from './types'
import type { Locale } from './i18n/config'

export const ORDER_PAY_WINDOW_MIN = 30

export class CheckoutError extends Error {
  constructor(public code: 'empty' | 'unavailable' | 'code' | 'rate' | 'generic', msg?: string) {
    super(msg ?? code)
  }
}

/** Prices a cart from the database (the only prices that count). */
export async function priceFromDb(productIds: string[], rawCode: string | undefined, locale: Locale, freeSample = false) {
  const db = serviceClient()
  const ids = [...new Set(productIds)].slice(0, 50)
  if (ids.length === 0) throw new CheckoutError('empty')

  const { data: products, error } = await db
    .from('products')
    .select('id, title_mn, title_en, price_mnt, status, is_free_sample')
    .in('id', ids)
  if (error) throw error
  const sellable = (products ?? []).filter((p) => p.status === 'published' && (freeSample ? p.is_free_sample : !p.is_free_sample))
  if (sellable.length !== ids.length) throw new CheckoutError('unavailable')

  const { data: bundleRows } = await db.from('bundles').select('*, bundle_items(product_id)').eq('active', true)
  const bundles: Bundle[] = (bundleRows ?? []).map(({ bundle_items, ...b }) => ({
    ...b, product_ids: (bundle_items as { product_id: string }[]).map((i) => i.product_id),
  }))

  let discount: DiscountCode | null = null
  const code = rawCode?.trim().toUpperCase() || undefined
  if (code) {
    const { data } = await db.from('discount_codes').select('*').eq('code', code).maybeSingle()
    discount = (data as DiscountCode) ?? null
  }

  const title = (p: { title_mn: string; title_en: string }) => (locale === 'en' ? p.title_en : p.title_mn)
  const items: PriceItem[] = sellable.map((p) => ({ id: p.id, title: title(p), price: p.price_mnt }))
  return { priced: priceCart(items, bundles, discount, code), discount, bundles }
}

/** Builds the order from database prices. Nothing price-related from the browser is trusted. */
export async function createOrder(input: {
  productIds: string[]
  email: string
  phone: string
  code?: string
  method: 'qpay' | 'bank_transfer' | 'free'
  locale: Locale
  userId?: string | null
  utm?: string | null
}): Promise<{ order: Order; token: string }> {
  const db = serviceClient()
  const { priced, discount } = await priceFromDb(input.productIds, input.code, input.locale, input.method === 'free')
  if (input.code && !priced.code?.ok) throw new CheckoutError('code')

  const token = newAccessToken()
  const method = priced.total === 0 ? 'free' : input.method

  const { data: order, error: oe } = await db
    .from('orders')
    .insert({
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      user_id: input.userId ?? null,
      locale: input.locale,
      subtotal_mnt: priced.subtotal,
      discount_mnt: priced.bundleSaving + priced.discount,
      total_mnt: priced.total,
      discount_code_id: priced.code?.ok ? discount!.id : null,
      payment_method: method,
      status: method === 'bank_transfer' ? 'awaiting_transfer' : 'pending',
      access_token_hash: hashToken(token),
      utm_source: input.utm?.slice(0, 100) ?? null,
    })
    .select('*')
    .single()
  if (oe) throw oe

  const { error: ie } = await db.from('order_items').insert(
    priced.lines.map((l) => ({
      order_id: order.id, product_id: l.id, title_snapshot: l.title, unit_price_mnt: l.price, line_total_mnt: l.lineTotal, bundle_id: l.bundleId,
    })),
  )
  if (ie) throw ie

  if (method === 'free') await markOrderPaid(order.id, 0, 'auto', null)
  return { order: order as Order, token }
}

export async function getOrderByNo(orderNo: string): Promise<Order | null> {
  const { data } = await serviceClient().from('orders').select('*').eq('order_no', orderNo).maybeSingle()
  return (data as Order) ?? null
}

/** The buyer may see an order if they hold its link secret or are signed in as its owner. */
export function canView(order: Order, token: string | null | undefined, user?: { id: string; email?: string | null } | null) {
  if (tokenMatches(token, order.access_token_hash)) return true
  if (order.email_token_hash && tokenMatches(token, order.email_token_hash)) return true
  if (user && (order.user_id === user.id || (user.email && user.email.toLowerCase() === order.email.toLowerCase()))) return true
  return false
}

export const isPayWindowOver = (o: Order) =>
  o.status === 'pending' && Date.now() - new Date(o.created_at).getTime() > ORDER_PAY_WINDOW_MIN * 60_000

/** Starts (or reuses) the payment for an order and returns what to show the buyer. */
export async function startPayment(order: Order, method: 'qpay' | 'bank_transfer'): Promise<PaymentStart> {
  const db = serviceClient()
  if (method !== order.payment_method) {
    await db.from('orders').update({
      payment_method: method, status: method === 'bank_transfer' ? 'awaiting_transfer' : 'pending',
    }).eq('id', order.id).in('status', ['pending', 'awaiting_transfer'])
  }

  const { data: existing } = await db
    .from('payments').select('*').eq('order_id', order.id).eq('provider', method).eq('status', 'pending')
    .order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (existing?.checkout_data) return existing.checkout_data as PaymentStart

  const provider = getProvider(method)!
  const start = await provider.createPayment(order, { description: `Tezard.OS ${order.order_no}` })
  await db.from('payments').insert({
    order_id: order.id, provider: method, provider_ref: start.providerRef, amount_mnt: order.total_mnt,
    checkout_data: start, raw: null,
  })

  if (method === 'bank_transfer' && !existing) {
    const { getBank } = await import('./catalog')
    await sendTransferInstructions({ to: order.email, locale: order.locale, orderNo: order.order_no, total: order.total_mnt, bank: await getBank() })
    await sendAdminNotice(`Bank transfer pending ${order.order_no}`, `${order.email} will transfer ${order.total_mnt}₮ for ${order.order_no}.`)
  }
  return start
}

/**
 * The one place an order becomes paid: QPay check, admin "mark as paid" and free orders all end here.
 * Safe to call many times; files are granted and the email is sent only once.
 */
export async function markOrderPaid(orderId: string, amount: number | null, confirmedBy: string, providerRef: string | null) {
  const db = serviceClient()
  const { data: result, error } = await db.rpc('mark_order_paid', { p_order_id: orderId, p_amount: amount })
  if (error) throw error

  if (providerRef) {
    await db.from('payments').update({ status: result === 'held' ? 'pending' : 'paid', confirmed_by: confirmedBy })
      .eq('order_id', orderId).eq('provider_ref', providerRef)
  } else if (result === 'paid') {
    await db.from('payments').update({ status: 'paid', confirmed_by: confirmedBy }).eq('order_id', orderId).eq('status', 'pending')
  }

  if (result === 'held') {
    const { data: o } = await db.from('orders').select('order_no, total_mnt').eq('id', orderId).single()
    await sendAdminNotice(`Order ${o?.order_no} held`, `Paid amount ${amount}₮ does not match total ${o?.total_mnt}₮. Check it in Admin › Orders.`)
  }
  if (result === 'paid') await sendDownloadEmail(orderId)
  return result as 'paid' | 'already_paid' | 'held' | 'not_found' | 'invalid_status'
}

/** Emails a fresh download link. Used after payment and by the admin "Resend" button. */
export async function sendDownloadEmail(orderId: string, opts: { refreshGrants?: boolean } = {}) {
  const db = serviceClient()
  if (opts.refreshGrants) await db.rpc('refresh_order_grants', { p_order_id: orderId })
  const token = newAccessToken()
  const { data: order } = await db.from('orders').update({ email_token_hash: hashToken(token) }).eq('id', orderId).select('*').single()
  if (!order) return
  const { data: items } = await db.from('order_items').select('title_snapshot, line_total_mnt').eq('order_id', orderId)
  await sendOrderPaidEmail({
    to: order.email, locale: order.locale, orderNo: order.order_no, token, total: order.total_mnt,
    lines: (items ?? []).map((i) => ({ title: i.title_snapshot, lineTotal: i.line_total_mnt })),
  })
}

/**
 * Asks QPay whether a pending order was paid (throttled to once per 4 seconds per order).
 * Called by the callback and by the payment page's status polling.
 */
export async function confirmIfPaid(order: Order, opts: { force?: boolean } = {}): Promise<Order['status']> {
  if (order.status !== 'pending' || order.payment_method !== 'qpay') return order.status
  const db = serviceClient()
  const { data: pay } = await db.from('payments').select('*').eq('order_id', order.id).eq('provider', 'qpay')
    .not('provider_ref', 'is', null).order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (!pay) return order.status
  if (!opts.force && pay.last_checked_at && Date.now() - new Date(pay.last_checked_at).getTime() < 4000) return order.status
  await db.from('payments').update({ last_checked_at: new Date().toISOString() }).eq('id', pay.id)

  const check = await getProvider('qpay')!.checkStatus(pay.provider_ref)
  if (check.status !== 'paid') return order.status
  await db.from('payments').update({ raw: check.raw ?? null }).eq('id', pay.id)
  const result = await markOrderPaid(order.id, check.paidAmount ?? null, 'auto', pay.provider_ref)
  return result === 'held' ? 'held' : 'paid'
}

export type DownloadRow = {
  orderItemId: string
  productId: string
  title: string
  files: { fileId: string; fileName: string; sizeBytes: number | null; grantId: string | null; left: number; expiresAt: string | null }[]
}

/** Files and remaining downloads for the order's download page. */
export async function getDownloads(orderId: string): Promise<DownloadRow[]> {
  const db = serviceClient()
  const { data: items } = await db
    .from('order_items')
    .select('id, product_id, title_snapshot, product:products(product_files(id, file_name, size_bytes)), grants:download_grants(id, product_file_id, expires_at, max_downloads, download_count, created_at)')
    .eq('order_id', orderId)
  type G = { id: string; product_file_id: string; expires_at: string; max_downloads: number; download_count: number; created_at: string }
  type I = { id: string; product_id: string; title_snapshot: string; product: { product_files: { id: string; file_name: string; size_bytes: number | null }[] } | null; grants: G[] }
  const now = Date.now()
  return ((items ?? []) as unknown as I[]).map((i) => ({
    orderItemId: i.id,
    productId: i.product_id,
    title: i.title_snapshot,
    files: (i.product?.product_files ?? []).map((f) => {
      const g = i.grants
        .filter((x) => x.product_file_id === f.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
      const live = g && new Date(g.expires_at).getTime() > now
      return {
        fileId: f.id, fileName: f.file_name, sizeBytes: f.size_bytes,
        grantId: g?.id ?? null, left: g && live ? g.max_downloads - g.download_count : 0, expiresAt: g?.expires_at ?? null,
      }
    }),
  }))
}
