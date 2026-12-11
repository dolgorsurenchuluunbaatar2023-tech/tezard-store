'use client'
import Link from 'next/link'
import { useActionState, useEffect } from 'react'
import { useHydrated, useSessionValue } from '@/lib/use-client-value'
import { placeOrder, type CheckoutState } from '@/lib/actions'
import { dict } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'
import { track } from '@/lib/track'
import { Summary, useQuote } from './CartView'

export function CheckoutForm({ locale, bundles, termsHref, refundHref, cartHref }: {
  locale: Locale; bundles: { id: string; title: string }[]; termsHref: string; refundHref: string; cartHref: string
}) {
  const t = dict(locale)
  const code = useSessionValue('tz_code')
  const utm = useSessionValue('tz_utm')
  const ready = useHydrated()
  const { items, pricing, pending } = useQuote(locale, code)
  const [state, action, submitting] = useActionState<CheckoutState, FormData>(placeOrder, {})

  useEffect(() => {
    if (pricing && items.length) track('InitiateCheckout', { value: pricing.total, ids: items.map((i) => i.id) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!pricing])

  if (ready && items.length === 0) return <p className="panel">{t.cart.empty} <Link href={cartHref}>{t.cart.browse}</Link></p>

  const err = state.error
  const msg = err === 'email' ? t.checkout.errEmail : err === 'phone' ? t.checkout.errPhone : err === 'license' ? t.checkout.errLicense
    : err === 'rate' ? t.checkout.errRate : err === 'setup' ? 'Supabase is not configured yet (see README).' : err ? t.checkout.errGeneric : null

  return (
    <form action={action} noValidate>
      <input type="hidden" name="ids" value={JSON.stringify(items.map((i) => i.id))} />
      <input type="hidden" name="code" value={pricing?.code?.ok ? pricing.code.code : ''} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="utm" value={utm} />
      <div className="field">
        <label htmlFor="email">{t.checkout.email}</label>
        <input className="input" id="email" name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={err === 'email' || undefined} aria-describedby="email-hint" />
        <span className="hint" id="email-hint">{t.checkout.emailHint}</span>
      </div>
      <div className="field">
        <label htmlFor="phone">{t.checkout.phone}</label>
        <input className="input" id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="9911 2233" required aria-invalid={err === 'phone' || undefined} aria-describedby="phone-hint" />
        <span className="hint" id="phone-hint">{t.checkout.phoneHint}</span>
      </div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
        <legend style={{ fontWeight: 800, marginBottom: 4 }}>{t.checkout.method}</legend>
        <div className="radio-cards">
          <label className="radio-card"><input type="radio" name="method" value="qpay" defaultChecked /><span><b>{t.checkout.qpay}</b><small>{t.checkout.qpaySub}</small></span></label>
          <label className="radio-card"><input type="radio" name="method" value="bank_transfer" /><span><b>{t.checkout.bank}</b><small>{t.checkout.bankSub}</small></span></label>
        </div>
      </fieldset>
      <label className="check" style={{ marginBottom: 16 }}>
        <input type="checkbox" name="license" required aria-invalid={err === 'license' || undefined} />
        <span>{t.checkout.license} <Link href={termsHref} target="_blank">{t.footer.terms}</Link> · <Link href={refundHref} target="_blank">{t.footer.refund}</Link></span>
      </label>
      <Summary pricing={pricing} t={t} bundles={bundles} pending={pending} />
      {msg && <p className="note red" role="alert" style={{ marginTop: 12 }}>{msg}</p>}
      <button className="btn block" style={{ marginTop: 16 }} disabled={submitting || !pricing} type="submit">
        {submitting ? t.checkout.paying : t.checkout.pay}
      </button>
      <p className="small muted" style={{ textAlign: 'center', marginTop: 8 }}>{t.checkout.noAccount}</p>
    </form>
  )
}
