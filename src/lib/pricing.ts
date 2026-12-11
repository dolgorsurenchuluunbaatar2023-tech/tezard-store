import type { Bundle, DiscountCode } from './types'

/**
 * Cart pricing. Pure function: the browser uses it for a live preview,
 * and the server runs it again from database prices when the order is created.
 * Digital products are bought once each, so every line has quantity 1.
 */

export type PriceItem = { id: string; title: string; price: number }

export type PricedLine = PriceItem & { lineTotal: number; bundleId: string | null }

export type Pricing = {
  lines: PricedLine[]
  subtotal: number
  bundleSaving: number
  discount: number
  total: number
  appliedBundles: { id: string; saving: number }[]
  code: { code: string; ok: boolean; reason?: 'invalid' | 'min' | 'expired' | 'used' } | null
  hints: { bundleId: string; need: number }[]
}

export function priceCart(
  items: PriceItem[],
  bundles: Bundle[],
  discount: DiscountCode | null,
  enteredCode?: string,
  now: Date = new Date(),
): Pricing {
  const unique = [...new Map(items.map((i) => [i.id, i])).values()]
  const lines: PricedLine[] = unique.map((i) => ({ ...i, lineTotal: i.price, bundleId: null }))
  const subtotal = lines.reduce((s, l) => s + l.price, 0)
  const applied: Pricing['appliedBundles'] = []
  const hints: Pricing['hints'] = []

  for (const b of bundles.filter((x) => x.active)) {
    const eligible = lines
      .filter((l) => l.bundleId === null && b.product_ids.includes(l.id))
      .sort((a, z) => z.price - a.price)

    if (b.rule === 'buy_x_pay_y' && b.buy_qty && b.pay_qty) {
      const groups = Math.floor(eligible.length / b.buy_qty)
      if (groups === 0) {
        if (eligible.length > 0) hints.push({ bundleId: b.id, need: b.buy_qty - eligible.length })
        continue
      }
      let saving = 0
      for (let g = 0; g < groups; g++) {
        const group = eligible.slice(g * b.buy_qty, (g + 1) * b.buy_qty)
        const free = group.slice(b.pay_qty) // the cheapest (buy - pay) in each group are free
        group.forEach((l) => (l.bundleId = b.id))
        free.forEach((l) => {
          saving += l.lineTotal
          l.lineTotal = 0
        })
      }
      applied.push({ id: b.id, saving })
    } else if (b.rule === 'fixed_price' && b.price_mnt) {
      const has = b.product_ids.every((pid) => eligible.some((l) => l.id === pid))
      if (!has) continue
      const set = eligible.filter((l) => b.product_ids.includes(l.id))
      const full = set.reduce((s, l) => s + l.lineTotal, 0)
      if (full <= b.price_mnt) continue
      // spread the bundle price across its lines proportionally (last line takes the rounding)
      let left = b.price_mnt
      set.forEach((l, i) => {
        const share = i === set.length - 1 ? left : Math.round((l.lineTotal / full) * b.price_mnt!)
        left -= share
        l.lineTotal = share
        l.bundleId = b.id
      })
      applied.push({ id: b.id, saving: full - b.price_mnt })
    }
  }

  const bundleSaving = applied.reduce((s, a) => s + a.saving, 0)
  const afterBundles = subtotal - bundleSaving
  let discountAmt = 0
  let code: Pricing['code'] = null

  if (enteredCode) {
    const c = discount
    if (!c || !c.active || c.code !== enteredCode.trim().toUpperCase()) code = { code: enteredCode, ok: false, reason: 'invalid' }
    else if ((c.starts_at && new Date(c.starts_at) > now) || (c.ends_at && new Date(c.ends_at) < now))
      code = { code: c.code, ok: false, reason: 'expired' }
    else if (c.max_uses !== null && c.used_count >= c.max_uses) code = { code: c.code, ok: false, reason: 'used' }
    else if (afterBundles < c.min_subtotal_mnt) code = { code: c.code, ok: false, reason: 'min' }
    else {
      discountAmt = c.kind === 'percent' ? Math.round((afterBundles * Math.min(c.value, 100)) / 100) : Math.min(c.value, afterBundles)
      code = { code: c.code, ok: true }
    }
  }

  return {
    lines,
    subtotal,
    bundleSaving,
    discount: discountAmt,
    total: Math.max(0, afterBundles - discountAmt),
    appliedBundles: applied,
    code,
    hints,
  }
}
