'use client'

/** Sends an event to Umami and Meta Pixel when they are configured. Safe to call anywhere. */
type W = Window & {
  umami?: { track: (name: string, data?: Record<string, unknown>) => void }
  fbq?: (...args: unknown[]) => void
}

export function track(
  event: 'AddToCart' | 'InitiateCheckout' | 'Purchase' | 'Lead' | 'ViewContent',
  data: { value?: number; ids?: string[]; orderNo?: string } = {},
) {
  if (typeof window === 'undefined') return
  const w = window as W
  try {
    w.umami?.track(event, { value: data.value, ids: data.ids?.join(','), order: data.orderNo })
    w.fbq?.(
      'track', event,
      { value: data.value, currency: 'MNT', content_ids: data.ids, content_type: 'product' },
      data.orderNo ? { eventID: `${event}-${data.orderNo}` } : undefined,
    )
  } catch { /* never break the page for analytics */ }
}
