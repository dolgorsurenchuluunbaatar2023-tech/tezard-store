import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { getBundle, getBundles, getSellableProducts } from '@/lib/catalog'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { Listing } from '@/components/Listing'

export async function generateStaticParams() {
  const b = await getBundles()
  return b.length ? b.map((x) => ({ slug: x.slug })) : [{ slug: '3-iig-2-iin-uneer' }]
}

export async function generateMetadata({ params }: PageProps<'/[lang]/bundles/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const locale = await getLocale()
  const b = await getBundle(slug)
  if (!b) return { robots: { index: false } }
  return pageMeta({ locale, path: `/bundles/${slug}`, title: pick(b, 'title', locale), description: pick(b, 'description', locale) })
}

export default function Page(props: PageProps<'/[lang]/bundles/[slug]'>) {
  return <Suspense fallback={<div className="wrap" style={{ minHeight: '60vh' }} />}><Body {...props} /></Suspense>
}

async function Body({ params }: PageProps<'/[lang]/bundles/[slug]'>) {
  const { slug } = await params
  const locale = await getLocale()
  const t = getDict(locale)
  const b = await getBundle(slug)
  if (!b) notFound()
  const products = (await getSellableProducts()).filter((p) => b.product_ids.includes(p.id))
  return <Listing title={pick(b, 'title', locale)} lead={pick(b, 'description', locale)} products={products} locale={locale} t={t} />
}
