import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { canView, getOrderByNo, isPayWindowOver, startPayment } from '@/lib/orders'
import { getBank } from '@/lib/catalog'
import { getUser } from '@/lib/supabase/server'
import { formatMNT } from '@/lib/format'
import { CopyText, PayStatus, SwitchMethod } from '@/components/PayClient'
import { Stepper } from '@/components/Stepper'
import type { PaymentStart } from '@/lib/payments/types'
import type { Dict } from '@/lib/i18n/mn'

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' }

export default async function PayPage(props: PageProps<'/[lang]/checkout/pay/[orderNo]'>) {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow">
      <Stepper steps={t.checkout.steps} current={1} label={t.checkout.step(2)} />
      <Suspense fallback={<p className="muted">{t.common.loading}</p>}>
        <Pay {...props} locale={locale} t={t} />
      </Suspense>
    </div>
  )
}

async function Pay({ params, searchParams, locale, t }: PageProps<'/[lang]/checkout/pay/[orderNo]'> & { locale: Locale; t: Dict }) {
  const { orderNo } = await params
  const sp = await searchParams
  const token = typeof sp.t === 'string' ? sp.t : ''
  const order = await getOrderByNo(orderNo)
  if (!order || !canView(order, token, await getUser())) {
    return <p className="note red">{t.download.invalid}</p>
  }
  const doneHref = `${localePath(locale, `/orders/${order.order_no}`)}?t=${encodeURIComponent(token)}`
  if (order.status === 'paid') redirect(doneHref)

  const head = (
    <>
      <h1>{t.pay.title}</h1>
      <p><span className="order-pill">{t.pay.order} {order.order_no}</span></p>
      <p style={{ fontSize: 18 }}>{t.pay.amount}: <b className="price" style={{ fontSize: 26 }}>{formatMNT(order.total_mnt)}</b></p>
    </>
  )

  if (order.status === 'held') return <>{head}<p className="note red">{t.pay.held}</p></>
  if (order.status === 'expired' || order.status === 'cancelled' || isPayWindowOver(order)) {
    return <>{head}<p className="note red">{t.pay.expired}</p><Link className="btn" href={localePath(locale, '/cart')}>{t.pay.tryAgain}</Link></>
  }

  if (order.payment_method === 'bank_transfer' || order.status === 'awaiting_transfer') {
    await startPayment(order, 'bank_transfer').catch((e) => console.error(e))
    const b = await getBank()
    const rows: [string, string][] = [[t.pay.bankName, b.bank_name], [t.pay.accName, b.account_name], [t.pay.accNo, b.account_number], [t.pay.iban, b.iban], [t.pay.amount, formatMNT(order.total_mnt)], [t.pay.reference, order.order_no]]
    return (
      <>
        {head}
        <section className="panel">
          <h2>{t.pay.bankTitle}</h2>
          <dl className="kv">
            {rows.map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>{k}</dt><dd>{v}</dd><CopyText text={k === t.pay.amount ? String(order.total_mnt) : v} label={t.pay.copy} done={t.pay.copied} />
              </div>
            ))}
          </dl>
          <p className="note" style={{ marginTop: 14 }}>{t.pay.referenceHint}</p>
          <p className="muted">{t.pay.bankWaiting}</p>
        </section>
        <PayStatus orderNo={order.order_no} token={token} locale={locale} doneHref={doneHref} poll={false} />
        <p style={{ textAlign: 'center' }}><SwitchMethod orderNo={order.order_no} token={token} to="qpay" label={t.pay.switchQpay} /></p>
      </>
    )
  }

  let start: PaymentStart | null = null
  try { start = await startPayment(order, 'qpay') } catch (e) { console.error('qpay start', e) }

  return (
    <>
      {head}
      {!start || start.kind !== 'qr' ? (
        <p className="note red">{t.pay.qpayError}</p>
      ) : (
        <>
          {start.deeplinks.length > 0 && (
            <section aria-labelledby="banks">
              <h2 id="banks" style={{ fontSize: 20 }}>{t.pay.pickBank}</h2>
              <div className="banks">
                {start.deeplinks.map((d) => (
                  <a className="bank" key={d.name + d.link} href={d.link} rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {d.logo && <img src={d.logo} alt="" width={32} height={32} loading="lazy" />}
                    <span>{d.description || d.name}</span>
                  </a>
                ))}
              </div>
            </section>
          )}
          <p className="muted" style={{ textAlign: 'center', margin: '14px 0 8px' }}>{t.pay.orScan}</p>
          <div className="qr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/png;base64,${start.qrImage}`} alt={t.pay.scan} width={240} height={240} />
            <span className="small muted">{t.pay.scan}</span>
          </div>
        </>
      )}
      <p className="small muted" style={{ textAlign: 'center' }}>{t.pay.keepOpen}</p>
      <PayStatus orderNo={order.order_no} token={token} locale={locale} doneHref={doneHref} poll={!!start} />
      <p style={{ textAlign: 'center' }}><SwitchMethod orderNo={order.order_no} token={token} to="bank_transfer" label={t.pay.switchBank} /></p>
    </>
  )
}
