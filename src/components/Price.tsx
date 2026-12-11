import { formatMNT } from '@/lib/format'

export function Price({ value, compareAt, freeLabel }: { value: number; compareAt?: number | null; freeLabel?: string }) {
  if (value === 0 && freeLabel) return <span className="price"><span className="free">{freeLabel}</span></span>
  return (
    <span className="price">
      {formatMNT(value)}
      {compareAt && compareAt > value ? <s aria-label="">{formatMNT(compareAt)}</s> : null}
    </span>
  )
}
