'use client'
import { useActionState, useEffect } from 'react'
import { getFreeSampleAction, type SampleState } from '@/lib/actions'
import { dict } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'
import { track } from '@/lib/track'

export function SampleForm({ locale }: { locale: Locale }) {
  const t = dict(locale)
  const [state, action, pending] = useActionState<SampleState, FormData>(getFreeSampleAction, {})
  useEffect(() => { if (state.ok) track('Lead') }, [state.ok])
  if (state.ok) return (
    <div className="panel">
      <p style={{ fontWeight: 800 }}>{t.sample.done}</p>
      {state.href && <a className="btn" href={state.href}>{t.sample.open}</a>}
    </div>
  )
  return (
    <form action={action} className="panel">
      <input type="hidden" name="locale" value={locale} />
      <div className="field">
        <label htmlFor="s-email">{t.sample.email}</label>
        <input className="input" id="s-email" name="email" type="email" autoComplete="email" inputMode="email" required aria-invalid={state.error === 'email' || undefined} />
      </div>
      <label className="check" style={{ marginBottom: 14 }}><input type="checkbox" name="consent" required /><span>{t.sample.consent}</span></label>
      {state.error && <p className="error" role="alert">{state.error === 'email' ? t.checkout.errEmail : state.error === 'consent' ? t.checkout.errLicense : state.error === 'rate' ? t.checkout.errRate : t.checkout.errGeneric}</p>}
      <button className="btn block" disabled={pending}>{pending ? t.checkout.paying : t.sample.cta}</button>
    </form>
  )
}
