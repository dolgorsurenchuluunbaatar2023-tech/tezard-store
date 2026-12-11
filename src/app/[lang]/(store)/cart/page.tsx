import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { getBundles } from '@/lib/catalog'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { CartView } from '@/components/CartView'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return pageMeta({ locale, path: '/cart', title: getDict(locale).cart.title, description: getDict(locale).meta.homeDesc, noindex: true })
}

export default async function CartPage() {
  const locale = await getLocale()
  const t = getDict(locale)
  const bundles = (await getBundles()).map((b) => ({ id: b.id, title: pick(b, 'title', locale) }))
  return (
    <div className="narrow">
      <h1>{t.cart.title}</h1>
      <CartView locale={locale} bundles={bundles} checkoutHref={localePath(locale, '/checkout')} shopHref={localePath(locale, '/products')} />
    </div>
  )
}
