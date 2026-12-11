import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { getBundles, getProduct, getProducts, getReviews, getSellableProducts } from '@/lib/catalog'
import { mediaUrl } from '@/lib/media'
import { formatDate, formatMNT, pick } from '@/lib/format'
import { jsonLd, pageMeta, siteUrl } from '@/lib/seo'
import { Gallery } from '@/components/Gallery'
import { AddToCart } from '@/components/AddToCart'
import { ShareButtons } from '@/components/ShareButtons'
import { ProductCard } from '@/components/ProductCard'
import { Price } from '@/components/Price'
import type { Dict } from '@/lib/i18n/mn'
import type { ProductFull } from '@/lib/types'

export async function generateStaticParams() {
  const products = await getProducts()
  const slugs = products.map((p) => ({ slug: p.slug }))
  return slugs.length ? slugs : [{ slug: 'nuuts-uut-goviin-naizuud-1' }]
}

export async function generateMetadata({ params }: PageProps<'/[lang]/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const locale = await getLocale()
  const p = await getProduct(slug)
  if (!p) return { title: getDict(locale).notFound.title, robots: { index: false } }
  const og = p.images.find((i) => i.kind === 'og') ?? p.images.find((i) => i.kind === 'gallery')
  const title = (locale === 'mn' ? p.seo_title_mn : p.seo_title_en) || pick(p, 'title', locale)
  const description = (locale === 'mn' ? p.seo_desc_mn : p.seo_desc_en) || pick(p, 'summary', locale)
  return pageMeta({
    locale, path: `/products/${p.slug}`, title, description,
    image: og ? { url: mediaUrl(og.path), width: og.width ?? 1200, height: og.height ?? 1200, alt: pick(og, 'alt', locale) } : undefined,
  })
}

export default function ProductPage(props: PageProps<'/[lang]/products/[slug]'>) {
  return (
    <Suspense fallback={<div className="wrap" style={{ minHeight: '70vh' }} aria-busy="true" />}>
      <ProductDetails {...props} />
    </Suspense>
  )
}

async function ProductDetails({ params }: PageProps<'/[lang]/products/[slug]'>) {
  const { slug } = await params
  const locale = await getLocale()
  const t = getDict(locale)
  const p = await getProduct(slug)
  if (!p) notFound()
  const [reviews, bundles, all] = await Promise.all([getReviews(p.id), getBundles(), getSellableProducts()])
  const L = (x: string) => localePath(locale, x)
  const title = pick(p, 'title', locale)
  const url = `${siteUrl()}${L(`/products/${p.slug}`)}`
  const gallery = p.images.filter((i) => i.kind === 'gallery')
  const inside = p.images.filter((i) => i.kind === 'inside').slice(0, 4)
  const bundle = bundles.find((b) => b.product_ids.includes(p.id))
  const related = all.filter((x) => x.id !== p.id).sort((a, b) => score(b, p) - score(a, p)).slice(0, 4)
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0
  const included = locale === 'mn' ? p.included_mn : p.included_en

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd(p, locale, url, reviews.length, avg))} />
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={L('/')}>Tezard.OS</Link><span aria-hidden="true">›</span>
          {p.category ? <Link href={L(`/categories/${p.category.slug}`)}>{pick(p.category, 'name', locale)}</Link> : <Link href={L('/products')}>{t.nav.shop}</Link>}
        </nav>
        <div className="product">
          <Gallery
            images={gallery.map((i) => ({ src: mediaUrl(i.path), alt: pick(i, 'alt', locale) || title, w: i.width ?? 1200, h: i.height ?? 1200 }))}
            labels={{ zoom: t.product.zoom, prev: t.product.prev, next: t.product.next, close: t.nav.close }}
          />
          <div className="info">
            <h1 style={{ fontSize: 'clamp(28px,4.5vw,42px)' }}>{title}</h1>
            {reviews.length > 0 && (
              <p><span className="stars" aria-hidden="true">{'★'.repeat(Math.round(avg))}</span> <a href="#reviews">{avg.toFixed(1)} · {reviews.length} {t.product.reviews.toLowerCase()}</a></p>
            )}
            <p style={{ fontSize: 18 }}>{pick(p, 'summary', locale)}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <span className="big-price"><Price value={p.price_mnt} compareAt={p.compare_at_mnt} freeLabel={t.common.free} /></span>
              {p.compare_at_mnt && p.compare_at_mnt > p.price_mnt && <span className="tag red" style={{ position: 'static' }}>{t.product.save(formatMNT(p.compare_at_mnt - p.price_mnt))}</span>}
            </div>
            {p.is_free_sample ? (
              <div className="buybox"><Link className="btn" href={L('/free-sample')}>{t.home.heroSample}</Link></div>
            ) : (
              <AddToCart
                title={title}
                priceText={formatMNT(p.price_mnt)}
                item={{ id: p.id, slug: p.slug, title_mn: p.title_mn, title_en: p.title_en, price: p.price_mnt, image: mediaUrl(gallery[0]?.path ?? '') }}
                labels={{ add: t.product.addToCart, inCart: t.product.inCart, buyNow: t.product.buyNow, cartHref: L('/cart') }}
              />
            )}
            <p className="small muted">{t.product.license}</p>
            <dl className="facts">
              {p.age_min != null && p.age_max != null && <div><dt>{t.product.age}</dt><dd>{t.product.ageRange(p.age_min, p.age_max)}</dd></div>}
              {p.page_count ? <div><dt>{t.product.pages}</dt><dd>{p.page_count}</dd></div> : null}
              <div><dt>{t.product.paper}</dt><dd>{p.paper_size}</dd></div>
              <div><dt>{t.product.format}</dt><dd>{t.product.pdf}</dd></div>
            </dl>
            {bundle && (
              <p className="note">{t.product.inBundle} <Link href={L(`/bundles/${bundle.slug}`)}>{pick(bundle, 'title', locale)}</Link></p>
            )}
            {included.length > 0 && (
              <section className="panel"><h2>{t.product.included}</h2><ul className="included">{included.map((x) => <li key={x}>{x}</li>)}</ul></section>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16, maxWidth: 900 }}>
          {pick(p, 'description', locale) && <section className="prose"><p style={{ fontSize: 18 }}>{pick(p, 'description', locale)}</p></section>}
          {inside.length > 0 && (
            <section className="panel" aria-labelledby="inside">
              <h2 id="inside">{t.product.lookInside}</h2>
              <div className="inside">
                {inside.map((i) => (
                  <figure key={i.id}>
                    <Image src={mediaUrl(i.path)} alt={pick(i, 'alt', locale)} width={i.width ?? 900} height={i.height ?? 1273} sizes="240px" loading="lazy" />
                    <figcaption>{pick(i, 'alt', locale)}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
          <section className="panel tips" aria-labelledby="tips">
            <h2 id="tips">{t.product.printTips}</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>{t.product.tips.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="small" style={{ marginTop: 8 }}><Link href={L('/how-to-print')}>{t.footer.howToPrint} →</Link></p>
          </section>
          <section aria-labelledby="share"><h2 id="share" className="sr-only">{t.product.share}</h2>
            <ShareButtons url={url} title={title} labels={{ share: t.product.share, copy: t.product.copyLink, copied: t.product.copied }} />
          </section>
          <Reviews id="reviews" t={t} locale={locale} reviews={reviews} />
        </div>

        {related.length > 0 && (
          <section className="section" aria-labelledby="related">
            <h2 id="related">{t.product.related}</h2>
            <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} locale={locale} t={t} />)}</div>
          </section>
        )}
      </div>
    </>
  )
}

function Reviews({ id, t, locale, reviews }: { id: string; t: Dict; locale: Locale; reviews: Awaited<ReturnType<typeof getReviews>> }) {
  return (
    <section id={id} className="panel" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{t.product.reviews}</h2>
      {reviews.length === 0 && <p className="muted">{t.product.noReviews}</p>}
      {reviews.map((r) => (
        <article className="review" key={r.id}>
          <p style={{ margin: 0 }}><span className="stars" aria-label={`${r.rating}/5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span> <b>{r.name}</b> <span className="small muted">{formatDate(r.created_at, locale)}</span></p>
          {r.body && <p style={{ margin: '4px 0 0' }}>{r.body}</p>}
        </article>
      ))}
    </section>
  )
}

function score(a: ProductFull, p: ProductFull) {
  let s = 0
  if (a.category_id && a.category_id === p.category_id) s += 2
  s += a.themes.filter((x) => p.themes.some((y) => y.id === x.id)).length
  if (a.is_bestseller) s += 0.5
  return s
}

function productLd(p: ProductFull, locale: Locale, url: string, count: number, avg: number) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pick(p, 'title', locale),
    description: pick(p, 'summary', locale),
    sku: p.slug,
    brand: { '@type': 'Brand', name: 'Tezard.OS' },
    image: p.images.filter((i) => i.kind !== 'inside').map((i) => (mediaUrl(i.path).startsWith('/') ? `${siteUrl()}${mediaUrl(i.path)}` : mediaUrl(i.path))),
    category: p.category ? pick(p.category, 'name', locale) : undefined,
    audience: p.age_min != null ? { '@type': 'PeopleAudience', suggestedMinAge: p.age_min, suggestedMaxAge: p.age_max } : undefined,
    offers: {
      '@type': 'Offer', url, price: p.price_mnt, priceCurrency: 'MNT', availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'Tezard.OS' },
    },
    ...(count > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: count } } : {}),
  }
}
