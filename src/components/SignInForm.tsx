'use client'
import { useState, useTransition } from 'react'
import { sendLoginCode, verifyLoginCode } from '@/lib/actions'
import { dict } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'

export function SignInForm({ locale, next }: { locale: Locale; next?: string }) {
  const t = dict(locale)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [pending, start] = useTransition()

  const send = () => start(async () => {
    setErr('')
    const r = await sendLoginCode(email, locale)
    if (r.ok) setSent(true)
    else setErr(r.error === 'email' ? t.checkout.errEmail : r.error === 'rate' ? t.checkout.errRate : t.checkout.errGeneric)
  })
  const verify = () => start(async () => {
    setErr('')
    const r = await verifyLoginCode(email, code, locale, next)
    if (r && !r.ok) setErr(r.error === 'rate' ? t.checkout.errRate : t.account.errCode)
  })

  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); if (sent) verify(); else send() }}>
      <div className="field">
        <label htmlFor="li-email">{t.account.email}</label>
        <input className="input" id="li-email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} readOnly={sent} />
      </div>
      {sent && (
        <div className="field">
          <label htmlFor="li-code">{t.account.code}</label>
          <input className="input" id="li-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={10} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus style={{ letterSpacing: 6, fontSize: 22 }} />
          <span className="hint">{t.account.sent(email)}</span>
        </div>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn block" disabled={pending}>{pending ? t.checkout.paying : sent ? t.account.verify : t.account.send}</button>
      {sent && <button type="button" className="linkbtn" onClick={() => { setSent(false); setCode('') }}>{t.account.resend}</button>}
    </form>
  )
}
