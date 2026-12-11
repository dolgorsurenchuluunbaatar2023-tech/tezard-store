import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { getBundles, getSellableProducts } from '@/lib/catalog'
import { mediaUrl } from '@/lib/media'
import { pick } from '@/lib/format'
import { pageMeta, jsonLd, siteUrl } from '@/lib/seo'
import { ProductCard } from '@/components/ProductCard'
import { TrustBadges } from '@/components/TrustBadges'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = getDict(locale)
  return { ...pageMeta({ locale, path: '/', title: t.meta.homeTitle, description: t.meta.homeDesc }), title: { absolute: t.meta.homeTitle } }
}

export default async function Home() {
  const locale = await getLocale()
  const t = getDict(locale)
  const [products, bundles] = await Promise.all([getSellableProducts(), getBundles()])
  const best = products.filter((p) => p.is_bestseller).slice(0, 8)
  const fresh = [...products].sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '')).slice(0, 8)
  const heroImgs = products.slice(0, 3).map((p) => p.images.find((i) => i.kind === 'gallery')).filter(Boolean)
  const L = (p: string) => localePath(locale, p)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'Tezard.OS', url: siteUrl(), logo: `${siteUrl()}/icon.png`,
        description: t.meta.homeDesc, areaServed: 'MN', currenciesAccepted: 'MNT',
      })} />
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>{t.home.heroTitle}</h1>
            <p className="lead">{t.home.heroLead}</p>
            <div className="ctas">
              <Link className="btn" href={L('/products')}>{t.home.heroCta}</Link>
              <Link className="btn ghost" href={L('/free-sample')}>{t.home.heroSample}</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            {heroImgs.map((im, k) => (
              <div className="card" key={im!.id}>
                <Image src={mediaUrl(im!.path)} alt="" width={500} height={500} priority={k === 0} sizes="(min-width:860px) 300px, 55vw" />
              </div>
            ))}
          </div>
        </div>
        <div className="hee cream" aria-hidden="true" />
      </section>

      <div className="wrap" style={{ marginTop: 20 }}><TrustBadges t={t} /></div>

      {best.length > 0 && (
        <section className="section wrap" aria-labelledby="best">
          <div className="section-head"><h2 id="best">{t.home.bestsellers}</h2><Link href={L('/products?sort=popular')}>{t.home.seeAll}</Link></div>
          <div className="grid">{best.map((p, k) => <ProductCard key={p.id} p={p} locale={locale} t={t} priority={k < 2} />)}</div>
        </section>
      )}

      {bundles.length > 0 && (
        <section className="wrap" aria-labelledby="bundles">
          <h2 id="bundles" className="sr-only">{t.home.bundles}</h2>
          {bundles.slice(0, 2).map((b) => (
            <div className="bundle-band" key={b.id} style={{ marginBottom: 12 }}>
              <div><h3>{pick(b, 'title', locale)}</h3><p style={{ margin: 0 }}>{pick(b, 'description', locale)}</p></div>
              <Link className="btn blue" href={L(`/bundles/${b.slug}`)}>{t.home.seeAll}</Link>
            </div>
          ))}
        </section>
      )}

      <section className="section wrap" aria-labelledby="new">
        <div className="section-head"><h2 id="new">{t.home.newReleases}</h2><Link href={L('/products')}>{t.home.seeAll}</Link></div>
        <div className="grid">{fresh.map((p) => <ProductCard key={p.id} p={p} locale={locale} t={t} />)}</div>
      </section>

      <section className="wrap" aria-labelledby="how" style={{ paddingBottom: 20 }}>
        <h2 id="how">{t.home.howTitle}</h2>
        <ol className="steps" style={{ padding: 0 }}>
          {t.home.how.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}
        </ol>
      </section>
    </>
  )
}
