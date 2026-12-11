import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { getBundles } from '@/lib/catalog'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { CheckoutForm } from '@/components/CheckoutForm'
import { Stepper } from '@/components/Stepper'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return pageMeta({ locale, path: '/checkout', title: t.checkout.title, description: t.meta.homeDesc, noindex: true })
}

export default async function Checkout() {
  const locale = await getLocale()
  const t = getDict(locale)
  const bundles = (await getBundles()).map((b) => ({ id: b.id, title: pick(b, 'title', locale) }))
  const L = (p: string) => localePath(locale, p)
  return (
    <div className="narrow">
      <Stepper steps={t.checkout.steps} current={0} label={t.checkout.step(1)} />
      <h1>{t.checkout.title}</h1>
      <CheckoutForm locale={locale} bundles={bundles} termsHref={L('/terms')} refundHref={L('/refund-policy')} cartHref={L('/products')} />
    </div>
  )
}
