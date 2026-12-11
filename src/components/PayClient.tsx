'use client'
import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { checkPaymentNow, switchPaymentMethod } from '@/lib/actions'
import { dict } from '@/lib/i18n/client'
import type { Locale } from '@/lib/i18n/config'

/** Polls the order status every 3s and moves to the download page when paid. */
export function PayStatus({ orderNo, token, locale, doneHref, poll }: { orderNo: string; token: string; locale: Locale; doneHref: string; poll: boolean }) {
  const t = dict(locale)
  const router = useRouter()
  const [status, setStatus] = useState<string>('pending')
  const [checking, start] = useTransition()

  useEffect(() => {
    if (!poll) return
    let stop = false
    let delay = 3000
    const tick = async () => {
      if (stop) return
      if (document.visibilityState === 'visible') {
        try {
          const r = await fetch(`/api/orders/${encodeURIComponent(orderNo)}/status?t=${encodeURIComponent(token)}`, { cache: 'no-store' })
          const j = (await r.json()) as { status: string }
          setStatus(j.status)
          if (j.status === 'paid') { router.replace(doneHref); return }
          if (j.status === 'expired' || j.status === 'held') { router.refresh(); return }
        } catch { /* offline, try again */ }
      }
      delay = Math.min(delay + 500, 8000)
      setTimeout(tick, delay)
    }
    const id = setTimeout(tick, delay)
    return () => { stop = true; clearTimeout(id) }
  }, [orderNo, token, doneHref, poll, router])

  return (
    <>
      {poll && status !== 'paid' && (
        <div className="waiting" role="status"><i /><i /><i />{t.pay.waiting}</div>
      )}
      {status === 'paid' && <p className="note blue" role="status">{t.pay.paid}</p>}
      {poll && (
        <button className="btn ghost block" disabled={checking} onClick={() => start(async () => {
          const r = await checkPaymentNow(orderNo, token)
          if (r.status === 'paid') router.replace(doneHref)
          else setStatus(String(r.status))
        })}>{t.pay.checkNow}</button>
      )}
    </>
  )
}

export function SwitchMethod({ orderNo, token, to, label }: { orderNo: string; token: string; to: 'qpay' | 'bank_transfer'; label: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <button className="linkbtn" disabled={pending} onClick={() => start(async () => {
      await switchPaymentMethod(orderNo, token, to)
      router.refresh()
    })}>{label}</button>
  )
}

export function CopyText({ text, label, done }: { text: string; label: string; done: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button className="btn ghost small" type="button" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800) } catch { /* ignore */ }
    }}>{ok ? done : label}</button>
  )
}
