import Link from 'next/link'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { getBundles } from '@/lib/catalog'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return pageMeta({ locale, path: '/bundles', title: t.nav.bundles,
    description: locale === 'mn' ? 'Багцаар авбал хямд: 3-ыг 2-ын үнээр болон бусад хямдрал.' : 'Save with bundles: 3 for the price of 2 and more.' })
}

export default async function Bundles() {
  const locale = await getLocale()
  const t = getDict(locale)
  const bundles = await getBundles()
  return (
    <div className="wrap section" style={{ paddingTop: 24 }}>
      <h1>{t.nav.bundles}</h1>
      <div style={{ display: 'grid', gap: 12 }}>
        {bundles.map((b) => (
          <div className="bundle-band" key={b.id}>
            <div><h2 style={{ margin: 0 }}>{pick(b, 'title', locale)}</h2><p style={{ margin: 0 }}>{pick(b, 'description', locale)}</p></div>
            <Link className="btn blue" href={localePath(locale, `/bundles/${b.slug}`)}>{t.home.seeAll}</Link>
          </div>
        ))}
        {bundles.length === 0 && <p className="note">{t.catalog.none}</p>}
      </div>
    </div>
  )
}
