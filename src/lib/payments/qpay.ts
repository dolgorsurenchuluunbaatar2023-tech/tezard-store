import 'server-only'
import { env } from '../env'
import type { PaymentProvider, PaymentCheck } from './types'

/**
 * QPay merchant API v2.
 * - POST /v2/auth/token      (Basic auth) → access_token
 * - POST /v2/invoice         → invoice_id, qr_image, qr_text, urls (bank deep links)
 * - POST /v2/payment/check   → count, paid_amount, rows
 * QPay's callback carries only the invoice id and no signature, so the callback is treated
 * as a hint and every confirmation goes through checkStatus().
 */

let cached: { token: string; expiresAt: number } | null = null

async function token(): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token
  const q = env.qpay()
  const res = await fetch(`${q.baseUrl}/v2/auth/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${q.username}:${q.password}`).toString('base64')}` },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`QPay auth failed: ${res.status}`)
  const j = (await res.json()) as { access_token: string; expires_in: number }
  // QPay returns expires_in as a unix timestamp; fall back to "seconds from now" if it looks small.
  const exp = j.expires_in > 1e9 ? j.expires_in * 1000 : Date.now() + j.expires_in * 1000
  cached = { token: j.access_token, expiresAt: exp }
  return j.access_token
}

async function call<T>(path: string, init: RequestInit): Promise<T> {
  const q = env.qpay()
  const doFetch = async () =>
    fetch(`${q.baseUrl}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
  let res = await doFetch()
  if (res.status === 401) {
    cached = null
    res = await doFetch()
  }
  if (!res.ok) throw new Error(`QPay ${path} failed: ${res.status} ${await res.text().catch(() => '')}`)
  const text = await res.text()
  return (text ? JSON.parse(text) : {}) as T
}

type InvoiceRes = {
  invoice_id: string
  qr_text: string
  qr_image: string
  qPay_shortUrl?: string
  urls?: { name: string; description: string; logo: string; link: string }[]
}

type CheckRes = { count: number; paid_amount?: number; rows: { payment_status: string; payment_amount: string | number }[] }

export const qpay: PaymentProvider = {
  id: 'qpay',
  currencies: ['MNT'],

  async createPayment(order, { description }) {
    const q = env.qpay()
    const callback = `${env.siteUrl()}/api/payments/qpay/callback/${q.callbackSecret}?order=${encodeURIComponent(order.order_no)}`
    const inv = await call<InvoiceRes>('/v2/invoice', {
      method: 'POST',
      body: JSON.stringify({
        invoice_code: q.invoiceCode,
        sender_invoice_no: order.order_no,
        invoice_receiver_code: 'terminal',
        invoice_description: description.slice(0, 250),
        amount: order.total_mnt,
        callback_url: callback,
      }),
    })
    return {
      kind: 'qr',
      providerRef: inv.invoice_id,
      qrImage: inv.qr_image,
      qrText: inv.qr_text,
      shortUrl: inv.qPay_shortUrl,
      deeplinks: inv.urls ?? [],
    }
  },

  async checkStatus(invoiceId): Promise<PaymentCheck> {
    const r = await call<CheckRes>('/v2/payment/check', {
      method: 'POST',
      body: JSON.stringify({ object_type: 'INVOICE', object_id: invoiceId, offset: { page_number: 1, page_limit: 100 } }),
    })
    const paidRows = (r.rows ?? []).filter((x) => x.payment_status === 'PAID')
    if (r.count > 0 && paidRows.length > 0) {
      const paidAmount = Number(r.paid_amount ?? paidRows.reduce((s, x) => s + Number(x.payment_amount), 0))
      return { status: 'paid', paidAmount, raw: r }
    }
    return { status: 'pending', raw: r }
  },

  async cancel(invoiceId) {
    await call(`/v2/invoice/${invoiceId}`, { method: 'DELETE' }).catch(() => undefined)
  },
}
