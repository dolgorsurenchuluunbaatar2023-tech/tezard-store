'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { hasSupabase } from './env'
import { isLocale, localePath, type Locale } from './i18n/config'
import { CheckoutError, canView, createOrder, getOrderByNo, priceFromDb, startPayment, confirmIfPaid } from './orders'
import { rateLimit } from './security'
import { serviceClient } from './supabase/admin'
import { getUser, userClient } from './supabase/server'
import { getBundles, getSellableProducts } from './catalog'
import { priceCart, type Pricing } from './pricing'
import { updateTag } from 'next/cache'

const loc = (v: unknown): Locale => (typeof v === 'string' && isLocale(v) ? v : 'mn')

// ───────────────────────── Cart quote ─────────────────────────
export async function quoteCart(input: { ids: string[]; code?: string; locale: string }): Promise<
  { ok: true; pricing: Pricing; removed: string[] } | { ok: false; error: 'unavailable' | 'empty' | 'generic' }
> {
  const ids = z.array(z.string().max(64)).max(50).parse(input.ids)
  const locale = loc(input.locale)
  if (ids.length === 0) return { ok: false, error: 'empty' }
  try {
    if (!hasSupabase()) {
      const products = (await getSellableProducts()).filter((p) => ids.includes(p.id))
      const pricing = priceCart(products.map((p) => ({ id: p.id, title: locale === 'en' ? p.title_en : p.title_mn, price: p.price_mnt })), await getBundles(), null, input.code)
      return { ok: true, pricing, removed: ids.filter((id) => !products.some((p) => p.id === id)) }
    }
    // drop anything no longer for sale instead of failing the whole cart
    const { data } = await serviceClient().from('products').select('id').in('id', ids).eq('status', 'published').eq('is_free_sample', false)
    const valid = (data ?? []).map((r) => r.id as string)
    const removed = ids.filter((id) => !valid.includes(id))
    if (valid.length === 0) return { ok: false, error: 'empty' }
    const { priced } = await priceFromDb(valid, input.code, locale)
    return { ok: true, pricing: priced, removed }
  } catch (e) {
    if (e instanceof CheckoutError && (e.code === 'empty' || e.code === 'unavailable')) return { ok: false, error: e.code }
    console.error('quoteCart', e)
    return { ok: false, error: 'generic' }
  }
}

// ───────────────────────── Checkout step 1 ─────────────────────────
const CheckoutSchema = z.object({
  email: z.email().max(200),
  phone: z.string().transform((s) => s.replace(/[\s-]/g, '').replace(/^\+?976/, '')).pipe(z.string().regex(/^\d{8}$/)),
  ids: z.array(z.string().uuid()).min(1).max(50),
  code: z.string().max(40).optional(),
  method: z.enum(['qpay', 'bank_transfer']),
  license: z.literal(true),
  locale: z.string(),
  utm: z.string().max(100).optional(),
})

export type CheckoutState = { error?: 'email' | 'phone' | 'license' | 'code' | 'unavailable' | 'rate' | 'generic' | 'setup' }

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const locale = loc(form.get('locale'))
  if (!hasSupabase()) return { error: 'setup' }
  const parsed = CheckoutSchema.safeParse({
    email: String(form.get('email') ?? '').trim().toLowerCase(),
    phone: String(form.get('phone') ?? ''),
    ids: JSON.parse(String(form.get('ids') ?? '[]')),
    code: String(form.get('code') ?? '').trim() || undefined,
    method: form.get('method'),
    license: form.get('license') === 'on',
    locale,
    utm: String(form.get('utm') ?? '') || undefined,
  })
  if (!parsed.success) {
    const f = parsed.error.issues[0]?.path[0]
    return { error: f === 'email' ? 'email' : f === 'phone' ? 'phone' : f === 'license' ? 'license' : 'generic' }
  }
  if (!(await rateLimit('checkout', 10, 600))) return { error: 'rate' }

  let dest: string
  try {
    const user = await getUser()
    const { order, token } = await createOrder({
      productIds: parsed.data.ids, email: parsed.data.email, phone: parsed.data.phone, code: parsed.data.code,
      method: parsed.data.method, locale, userId: user?.id ?? null, utm: parsed.data.utm,
    })
    dest = order.status === 'paid'
      ? `${localePath(locale, `/orders/${order.order_no}`)}?t=${token}`
      : `${localePath(locale, `/checkout/pay/${order.order_no}`)}?t=${token}`
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.code === 'code' ? 'code' : e.code === 'unavailable' ? 'unavailable' : 'generic' }
    console.error('placeOrder', e)
    return { error: 'generic' }
  }
  redirect(dest)
}

// ───────────────────────── Payment page ─────────────────────────
export async function switchPaymentMethod(orderNo: string, token: string, method: 'qpay' | 'bank_transfer') {
  const order = await getOrderByNo(orderNo)
  if (!order || !canView(order, token, await getUser())) return { ok: false }
  if (!['pending', 'awaiting_transfer'].includes(order.status)) return { ok: false }
  try {
    await startPayment(order, method)
    return { ok: true }
  } catch (e) {
    console.error('switchPaymentMethod', e)
    return { ok: false }
  }
}

/** "I've paid, check now" button. Rate limited; asks QPay directly. */
export async function checkPaymentNow(orderNo: string, token: string) {
  if (!(await rateLimit('paycheck', 20, 60))) return { status: 'pending' as const }
  const order = await getOrderByNo(orderNo)
  if (!order || !canView(order, token, await getUser())) return { status: 'unknown' as const }
  try {
    return { status: await confirmIfPaid(order) }
  } catch (e) {
    console.error('checkPaymentNow', e)
    return { status: order.status }
  }
}

// ───────────────────────── Free sample ─────────────────────────
export type SampleState = { ok?: boolean; error?: 'email' | 'consent' | 'rate' | 'generic' | 'setup'; href?: string }

export async function getFreeSampleAction(_prev: SampleState, form: FormData): Promise<SampleState> {
  const locale = loc(form.get('locale'))
  if (!hasSupabase()) return { error: 'setup' }
  const email = z.email().max(200).safeParse(String(form.get('email') ?? '').trim().toLowerCase())
  if (!email.success) return { error: 'email' }
  if (form.get('consent') !== 'on') return { error: 'consent' }
  if (!(await rateLimit('sample', 5, 3600))) return { error: 'rate' }
  try {
    const db = serviceClient()
    await db.from('subscribers').upsert({ email: email.data, locale, source: 'free_sample', unsubscribed_at: null }, { onConflict: 'email' })
    const { data: sample } = await db.from('products').select('id').eq('is_free_sample', true).eq('status', 'published').limit(1).maybeSingle()
    if (!sample) return { ok: true }
    const { order, token } = await createOrder({ productIds: [sample.id], email: email.data, phone: '', method: 'free', locale })
    return { ok: true, href: `${localePath(locale, `/orders/${order.order_no}`)}?t=${token}` }
  } catch (e) {
    console.error('free sample', e)
    return { error: 'generic' }
  }
}

// ───────────────────────── Reviews (buyers only) ─────────────────────────
export type ReviewState = { ok?: boolean; error?: string }

export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  const schema = z.object({
    orderNo: z.string().max(20), token: z.string().max(100), productId: z.string().uuid(),
    name: z.string().trim().min(1).max(60), rating: z.coerce.number().int().min(1).max(5), body: z.string().trim().max(1500),
  })
  const p = schema.safeParse(Object.fromEntries(form))
  if (!p.success) return { error: 'invalid' }
  if (!(await rateLimit('review', 5, 3600))) return { error: 'rate' }
  const order = await getOrderByNo(p.data.orderNo)
  if (!order || order.status !== 'paid' || !canView(order, p.data.token, await getUser())) return { error: 'forbidden' }
  const db = serviceClient()
  const { data: item } = await db.from('order_items').select('id').eq('order_id', order.id).eq('product_id', p.data.productId).maybeSingle()
  if (!item) return { error: 'forbidden' }
  const { error } = await db.from('reviews').upsert(
    { product_id: p.data.productId, order_id: order.id, name: p.data.name, rating: p.data.rating, body: p.data.body, status: 'pending' },
    { onConflict: 'order_id,product_id' },
  )
  if (error) return { error: 'generic' }
  return { ok: true }
}

// ───────────────────────── Account: email code sign-in ─────────────────────────
export async function sendLoginCode(email: string, locale: string) {
  const e = z.email().safeParse(email.trim().toLowerCase())
  if (!e.success) return { ok: false, error: 'email' }
  if (!(await rateLimit('login-send', 5, 900))) return { ok: false, error: 'rate' }
  if (!(await rateLimit('login-send-email', 3, 900, e.data))) return { ok: false, error: 'rate' }
  const supabase = await userClient()
  const { error } = await supabase.auth.signInWithOtp({ email: e.data, options: { shouldCreateUser: true, data: { locale: loc(locale) } } })
  if (error) { console.error('otp', error.message); return { ok: false, error: 'generic' } }
  return { ok: true }
}

export async function verifyLoginCode(email: string, code: string, locale: string, next?: string) {
  if (!(await rateLimit('login-verify', 10, 900))) return { ok: false, error: 'rate' }
  const supabase = await userClient()
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' })
  if (error) return { ok: false, error: 'code' }
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : localePath(loc(locale), '/account/downloads')
  redirect(safeNext)
}

export async function signOut(locale: string) {
  const supabase = await userClient()
  await supabase.auth.signOut()
  redirect(localePath(loc(locale), '/'))
}

/** Used by My Downloads: a fresh 24h/5-download grant for one purchased order. */
export async function refreshMyGrants(orderId: string) {
  const user = await getUser()
  if (!user) return { ok: false }
  if (!(await rateLimit('refresh-grants', 10, 3600, user.id))) return { ok: false }
  const supabase = await userClient() // RLS: only returns the order if it's theirs
  const { data: order } = await supabase.from('orders').select('id, status').eq('id', orderId).maybeSingle()
  if (!order || order.status !== 'paid') return { ok: false }
  await serviceClient().rpc('refresh_order_grants', { p_order_id: order.id })
  updateTag(`order-${order.id}`)
  return { ok: true }
}
