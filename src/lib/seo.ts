import type { Metadata } from 'next'
import { localePath, type Locale } from './i18n/config'

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Unique title/description, canonical URL, hreflang pair and share images for one page. */
export function pageMeta(opts: {
  locale: Locale
  path: string // path without locale prefix, e.g. /products/x
  title: string
  description: string
  image?: { url: string; width?: number; height?: number; alt?: string }
  noindex?: boolean
  type?: 'website' | 'article'
}): Metadata {
  const url = localePath(opts.locale, opts.path)
  const image = opts.image ?? { url: '/og-default.png', width: 1200, height: 630, alt: 'Tezard.OS' }
  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: url,
      languages: { mn: localePath('mn', opts.path), en: localePath('en', opts.path), 'x-default': localePath('mn', opts.path) },
    },
    openGraph: {
      type: opts.type ?? 'website',
      url,
      siteName: 'Tezard.OS',
      title: opts.title,
      description: opts.description,
      locale: opts.locale === 'mn' ? 'mn_MN' : 'en_US',
      alternateLocale: opts.locale === 'mn' ? ['en_US'] : ['mn_MN'],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: [image.url] },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
  }
}

/** Escapes JSON-LD so product text can never break out of the script tag. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })
