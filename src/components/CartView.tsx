'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState, useTransition } from 'react'
import { cart, useCart } from '@/lib/cart-store'
import { quoteCart } from '@/lib/actions'
import { formatMNT } from '@/lib/format'
import type { Pricing } from '@/lib/pricing'
import type { Locale } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n/mn'
import { setSessionValue, useHydrated, useSessionValue } from '@/lib/use-client-value'
import { dict } from '@/lib/i18n/client'

type Bundles = { id: string; title: string }[]

export function useQuote(locale: Locale, code: string) {
  const items = useCart()
  const [pricing, setPricing] = useState<Pricing | null>(null)
  const [pending, start] = useTransition()
  const key = items.map((i) => i.id).join(',')
  useEffect(() => {
    if (!key) return
    start(async () => {
      const r = await quoteCart({ ids: key.split(','), code: code || undefined, locale })
      if (r.ok) {
        r.removed.forEach((id) => cart.remove(id))
        setPricing(r.pricing)
      }
    })
  }, [key, code, locale])
  return { items, pricing: key ? pricing : null, pending }
}

export function Summary({ pricing, t, bundles, pending }: { pricing: Pricing | null; t: Dict; bundles: Bundles; pending: boolean }) {
  if (!pricing) return <div className="summary" aria-busy="true"><p className="muted" style={{ margin: 0 }}>{t.cart.calculating}</p></div>
  return (
    <div className="summary" aria-live="polite" style={{ opacity: pending ? 0.6 : 1 }}>
      <div className="row"><span>{t.cart.subtotal}</span><span className="nowrap">{formatMNT(pricing.subtotal)}</span></div>
      {pricing.bundleSaving > 0 && <div className="row saving"><span>{t.cart.bundleSaving}</span><span className="nowrap">−{formatMNT(pricing.bundleSaving)}</span></div>}
      {pricing.discount > 0 && <div className="row saving"><span>{t.cart.discount} ({pricing.code?.code})</span><span className="nowrap">−{formatMNT(pricing.discount)}</span></div>}
      <div className="row total"><span>{t.cart.total}</span><span className="nowrap">{formatMNT(pricing.total)}</span></div>
      {pricing.hints.map((h) => {
        const b = bundles.find((x) => x.id === h.bundleId)
        return b ? <p key={h.bundleId} className="note" style={{ marginTop: 10, marginBottom: 0 }}>{t.cart.bundleHint(h.need, b.title)}</p> : null
      })}
    </div>
  )
}

export function CartView({ locale, bundles, checkoutHref, shopHref }: { locale: Locale; bundles: Bundles; checkoutHref: string; shopHref: string }) {
  const t = dict(locale)
  const code = useSessionValue('tz_code')
  const [draft, setDraft] = useState<string | null>(null)
  const hydrated = useHydrated()
  const { items, pricing, pending } = useQuote(locale, code)
  const applyCode = (c: string) => setSessionValue('tz_code', c)

  if (!hydrated) return <p className="muted">{t.common.loading}</p>
  if (items.length === 0) return (
    <div className="panel" style={{ textAlign: 'center' }}>
      <p>{t.cart.empty}</p>
      <Link className="btn" href={shopHref}>{t.cart.browse}</Link>
    </div>
  )
  const codeBad = pricing?.code && !pricing.code.ok
  return (
    <>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((i) => {
          const line = pricing?.lines.find((l) => l.id === i.id)
          return (
            <li className="cart-line" key={i.id}>
              <Image src={i.image || '/og-default.png'} alt="" width={64} height={64} />
              <div>
                <div className="t">{locale === 'en' ? i.title_en : i.title_mn}</div>
                <button className="linkbtn" style={{ minHeight: 36, padding: '4px 0' }} onClick={() => cart.remove(i.id)}>{t.cart.remove}</button>
              </div>
              <div style={{ textAlign: 'right' }}>
                {line && line.lineTotal < line.price ? <><s className="muted small nowrap">{formatMNT(line.price)}</s><br /><b className="nowrap">{formatMNT(line.lineTotal)}</b></> : <b className="nowrap">{formatMNT(i.price)}</b>}
              </div>
            </li>
          )
        })}
      </ul>
      <form className="field" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); applyCode((draft ?? code).trim().toUpperCase()) }}>
        <label htmlFor="code">{t.cart.code}</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input id="code" className="input" value={draft ?? code} onChange={(e) => setDraft(e.target.value)} autoCapitalize="characters" autoComplete="off" aria-invalid={codeBad ? true : undefined} />
          <button className="btn ghost" type="submit">{t.cart.apply}</button>
        </div>
        {pricing?.code?.ok && <span className="small" style={{ color: 'var(--green)', fontWeight: 800 }}>✓ {t.cart.codeOk}</span>}
        {codeBad && <span className="error">✕ {pricing!.code!.code}</span>}
      </form>
      <Summary pricing={pricing} t={t} bundles={bundles} pending={pending} />
      <Link className="btn block" style={{ marginTop: 16 }} href={checkoutHref} aria-disabled={!pricing}>{t.cart.checkout}</Link>
    </>
  )
}
