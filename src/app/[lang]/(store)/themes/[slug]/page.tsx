import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { getThemes, getSellableProducts } from '@/lib/catalog'
import { filterProducts } from '@/lib/filter'
import { pick } from '@/lib/format'
import { pageMeta } from '@/lib/seo'
import { Listing } from '@/components/Listing'

export async function generateStaticParams() {
  const c = await getThemes()
  return c.length ? c.map((x) => ({ slug: x.slug })) : [{ slug: 'animals' }]
}

export async function generateMetadata({ params }: PageProps<'/[lang]/themes/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const locale = await getLocale()
  const c = (await getThemes()).find((x) => x.slug === slug)
  if (!c) return { robots: { index: false } }
  const name = pick(c, 'name', locale)
  return pageMeta({ locale, path: `/themes/${slug}`, title: name,
    description: locale === 'mn' ? `${name}: хүүхдэд зориулсан хэвлэх PDF. QPay-ээр төлөөд шууд татна.` : `${name}: printable PDFs for kids. Pay with QPay and download instantly.` })
}

export default function Page(props: PageProps<'/[lang]/themes/[slug]'>) {
  return <Suspense fallback={<div className="wrap" style={{ minHeight: '60vh' }} />}><Body {...props} /></Suspense>
}

async function Body({ params }: PageProps<'/[lang]/themes/[slug]'>) {
  const { slug } = await params
  const locale = await getLocale()
  const t = getDict(locale)
  const c = (await getThemes()).find((x) => x.slug === slug)
  if (!c) notFound()
  const products = filterProducts(await getSellableProducts(), { theme: slug })
  return <Listing title={pick(c, 'name', locale)} products={products} locale={locale} t={t} />
}
