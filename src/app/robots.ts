import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const disallow = ['/admin', '/checkout', '/cart', '/account', '/orders', '/api/']
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: [...disallow, ...disallow.map((d) => `/en${d}`)] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
