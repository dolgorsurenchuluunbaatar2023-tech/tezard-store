import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { canView, getDownloads, getOrderByNo } from '@/lib/orders'
import { getUser } from '@/lib/supabase/server'
import { formatDateTime } from '@/lib/format'
import { serviceClient } from '@/lib/supabase/admin'
import { PurchaseDone, ReviewForm } from '@/components/OrderClient'
import { Stepper } from '@/components/Stepper'
import type { Dict } from '@/lib/i18n/mn'

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' }

export default async function OrderPage(props: PageProps<'/[lang]/orders/[orderNo]'>) {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow">
      <Stepper steps={t.checkout.steps} current={2} label={t.checkout.step(3)} />
      <Suspense fallback={<p className="muted">{t.common.loading}</p>}>
        <Order {...props} locale={locale} t={t} />
      </Suspense>
    </div>
  )
}

const fmtSize = (b: number | null) => (b ? `${(b / 1024 / 1024).toFixed(1)} MB` : 'PDF')

async function Order({ params, searchParams, locale, t }: PageProps<'/[lang]/orders/[orderNo]'> & { locale: Locale; t: Dict }) {
  const { orderNo } = await params
  const sp = await searchParams
  const token = typeof sp.t === 'string' ? sp.t : ''
  const dl = typeof sp.dl === 'string' ? sp.dl : ''
  const user = await getUser()
  const order = await getOrderByNo(orderNo)
  if (!order || !canView(order, token, user)) {
    return <p className="note red">{t.download.invalid} <Link href={localePath(locale, '/account/sign-in')}>{t.account.signIn}</Link></p>
  }
  if (order.status !== 'paid') {
    return (
      <>
        <p className="note">{t.download.notPaid}</p>
        <Link className="btn" href={`${localePath(locale, `/checkout/pay/${order.order_no}`)}?t=${encodeURIComponent(token)}`}>{t.download.goPay}</Link>
      </>
    )
  }

  const rows = await getDownloads(order.id)
  const { data: reviewed } = await serviceClient().from('reviews').select('product_id').eq('order_id', order.id)
  const back = localePath(locale, `/orders/${order.order_no}`)
  const isSample = order.payment_method === 'free' && order.total_mnt === 0 && order.phone === ''
  const dlMsg = dl === 'expired' ? t.download.expired : dl === 'used' ? t.download.used : dl === 'rate' ? t.checkout.errRate : dl ? t.checkout.errGeneric : ''

  return (
    <>
      <PurchaseDone orderNo={order.order_no} value={order.total_mnt} ids={rows.map((r) => r.productId)} isSample={isSample} />
      <div className="success">
        <h1>{t.download.title}</h1>
        <p style={{ margin: 0, fontWeight: 800 }}>{t.download.paidLine} · {t.download.order} {order.order_no}</p>
      </div>
      <p style={{ marginTop: 14 }}>{t.download.emailed(order.email)}</p>
      <p className="note">{t.download.limits} <b>{t.download.printReminder}</b></p>
      {dlMsg && <p className="note red" role="alert">{dlMsg}. {t.download.renew}: <Link href={localePath(locale, '/account/downloads')}>{t.download.renewBtn}</Link></p>}

      {rows.map((r) => (
        <section key={r.orderItemId} style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: 20 }}>{r.title}</h2>
          {r.files.map((f) => {
            const live = f.grantId && f.left > 0
            return (
              <div className="file" key={f.fileId}>
                <div className="ic">PDF</div>
                <div className="nm">{f.fileName}<small>{fmtSize(f.sizeBytes)} · {live ? `${t.download.left(f.left)} · ${formatDateTime(f.expiresAt!, locale)}` : f.left === 0 && f.grantId ? t.download.used : t.download.expired}</small></div>
                {live ? (
                  <a className="btn blue small" href={`/api/download/${f.grantId}?t=${encodeURIComponent(token)}&back=${encodeURIComponent(back)}`} rel="nofollow">{t.download.file}</a>
                ) : (
                  <Link className="btn ghost small" href={localePath(locale, '/account/downloads')}>{t.download.renewBtn}</Link>
                )}
              </div>
            )
          })}
          {!isSample && !(reviewed ?? []).some((x) => x.product_id === r.productId) && (
            <details className="panel" style={{ marginTop: 10 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800, minHeight: 32 }}>{t.download.reviewTitle}</summary>
              <ReviewForm orderNo={order.order_no} token={token} productId={r.productId} locale={locale} />
            </details>
          )}
        </section>
      ))}
      <p style={{ marginTop: 24 }}><Link href={localePath(locale, '/products')}>← {t.cart.browse}</Link></p>
    </>
  )
}
