import type { Locale } from './i18n/config'

/** 9900 → "9,900₮" */
export function formatMNT(amount: number): string {
  const n = Math.round(amount)
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}₮`
}

export function formatDate(iso: string | Date, locale: Locale): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return new Intl.DateTimeFormat(locale === 'mn' ? 'mn-MN' : 'en-GB', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Ulaanbaatar',
  }).format(d)
}

export function formatDateTime(iso: string | Date, locale: Locale): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return new Intl.DateTimeFormat(locale === 'mn' ? 'mn-MN' : 'en-GB', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ulaanbaatar',
  }).format(d)
}

/** Picks the _mn or _en field of a bilingual row, falling back to Mongolian. */
export function pick<T extends Record<string, unknown>>(row: T, field: string, locale: Locale): string {
  const v = row[`${field}_${locale}`] ?? row[`${field}_mn`]
  return typeof v === 'string' ? v : ''
}
