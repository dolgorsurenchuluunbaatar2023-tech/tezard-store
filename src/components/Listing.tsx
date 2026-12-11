import Link from 'next/link'
import type { Locale } from '@/lib/i18n/config'
import { localePath } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n/mn'
import type { ProductFull } from '@/lib/types'
import { ProductCard } from './ProductCard'

/** Simple, fully static list page used by categories, themes and bundles. */
export function Listing({ title, lead, products, locale, t, children }: {
  title: string; lead?: string; products: ProductFull[]; locale: Locale; t: Dict; children?: React.ReactNode
}) {
  return (
    <div className="wrap section" style={{ paddingTop: 24 }}>
      <nav className="crumbs" aria-label="Breadcrumb" style={{ paddingTop: 0 }}>
        <Link href={localePath(locale, '/')}>Tezard.OS</Link><span aria-hidden="true">›</span>
        <Link href={localePath(locale, '/products')}>{t.nav.shop}</Link>
      </nav>
      <h1>{title}</h1>
      {lead && <p className="muted" style={{ fontSize: 18, maxWidth: 640 }}>{lead}</p>}
      {children}
      <p className="muted">{t.catalog.results(products.length)}</p>
      {products.length === 0 ? <p className="note">{t.catalog.none}</p> : (
        <div className="grid">{products.map((p, k) => <ProductCard key={p.id} p={p} locale={locale} t={t} priority={k < 2} />)}</div>
      )}
    </div>
  )
}
