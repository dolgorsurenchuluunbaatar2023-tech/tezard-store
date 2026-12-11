import type { ProductFull } from './types'

export type Filters = { q?: string; category?: string; theme?: string; age?: string; price?: string; sort?: string }

const norm = (s: string) => s.toLowerCase().normalize('NFKD')

/** Search + filters for the catalog. Ranges like "3-5" overlap-match the product's age range. */
export function filterProducts(products: ProductFull[], f: Filters): ProductFull[] {
  let list = products
  if (f.q) {
    const q = norm(f.q.trim())
    list = list.filter((p) =>
      [p.title_mn, p.title_en, p.summary_mn, p.summary_en, p.slug, ...p.themes.flatMap((t) => [t.name_mn, t.name_en])]
        .some((s) => norm(s).includes(q)))
  }
  if (f.category) list = list.filter((p) => p.category?.slug === f.category)
  if (f.theme) list = list.filter((p) => p.themes.some((t) => t.slug === f.theme))
  if (f.age) {
    const [a, b] = f.age.split('-').map(Number)
    if (!Number.isNaN(a) && !Number.isNaN(b)) list = list.filter((p) => (p.age_min ?? 0) <= b && (p.age_max ?? 99) >= a)
  }
  if (f.price) {
    const [lo, hi] = f.price.split('-')
    const min = Number(lo) || 0
    const max = hi ? Number(hi) : Infinity
    list = list.filter((p) => p.price_mnt >= min && p.price_mnt <= max)
  }
  const sorted = [...list]
  if (f.sort === 'price-asc') sorted.sort((a, b) => a.price_mnt - b.price_mnt)
  else if (f.sort === 'price-desc') sorted.sort((a, b) => b.price_mnt - a.price_mnt)
  else if (f.sort === 'popular') sorted.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller))
  else sorted.sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
  return sorted
}
