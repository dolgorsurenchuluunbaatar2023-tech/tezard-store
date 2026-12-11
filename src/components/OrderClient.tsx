'use client'
import { useActionState, useEffect } from 'react'
import { cart } from '@/lib/cart-store'
import { track } from '@/lib/track'
import { submitReview, type ReviewState } from '@/lib/actions'
import { dict } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'

/** Fires the Purchase event once per order (deduplicated with the order number) and empties the cart. */
export function PurchaseDone({ orderNo, value, ids, isSample }: { orderNo: string; value: number; ids: string[]; isSample: boolean }) {
  useEffect(() => {
    try {
      const k = `tz_tracked_${orderNo}`
      if (localStorage.getItem(k)) return
      localStorage.setItem(k, '1')
    } catch { /* ignore */ }
    if (isSample) track('Lead', { orderNo })
    else {
      track('Purchase', { value, ids, orderNo })
      cart.clear()
      try { sessionStorage.removeItem('tz_code') } catch { /* ignore */ }
    }
  }, [orderNo, value, ids, isSample])
  return null
}

export function ReviewForm({ orderNo, token, productId, locale }: { orderNo: string; token: string; productId: string; locale: Locale }) {
  const t = dict(locale)
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, {})
  if (state.ok) return <p className="note blue">{t.download.reviewThanks}</p>
  return (
    <form action={action} style={{ marginTop: 10 }}>
      <input type="hidden" name="orderNo" value={orderNo} />
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="productId" value={productId} />
      <div className="form-grid">
        <div className="field"><label htmlFor={`n-${productId}`}>{t.download.reviewName}</label><input className="input" id={`n-${productId}`} name="name" required maxLength={60} /></div>
        <div className="field"><label htmlFor={`r-${productId}`}>{t.download.reviewRating}</label>
          <select className="input" id={`r-${productId}`} name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}</select></div>
      </div>
      <div className="field"><label htmlFor={`b-${productId}`}>{t.download.reviewBody}</label><textarea className="input" id={`b-${productId}`} name="body" maxLength={1500} /></div>
      {state.error && <p className="error">{t.checkout.errGeneric}</p>}
      <button className="btn blue small" disabled={pending}>{t.download.reviewSend}</button>
    </form>
  )
}
