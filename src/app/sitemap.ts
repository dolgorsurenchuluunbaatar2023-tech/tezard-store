import type { MetadataRoute } from 'next'
import { getBundles, getCategories, getProducts, getThemes } from '@/lib/catalog'
import { localePath } from '@/lib/i18n/config'
import { siteUrl } from '@/lib/seo'

/** Every public page in both languages, with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [products, categories, themes, bundles] = await Promise.all([getProducts(), getCategories(), getThemes(), getBundles()])
  const entry = (path: string, lastModified?: string, priority = 0.6): MetadataRoute.Sitemap[number] => ({
    url: `${base}${localePath('mn', path)}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
    priority,
    alternates: { languages: { mn: `${base}${localePath('mn', path)}`, en: `${base}${localePath('en', path)}` } },
  })
  return [
    entry('/', undefined, 1),
    entry('/products', undefined, 0.9),
    entry('/bundles', undefined, 0.7),
    entry('/free-sample', undefined, 0.7),
    ...['/faq', '/how-to-print', '/contact', '/refund-policy', '/terms', '/privacy'].map((p) => entry(p, undefined, 0.3)),
    ...products.map((p) => entry(`/products/${p.slug}`, p.updated_at, 0.8)),
    ...categories.map((c) => entry(`/categories/${c.slug}`, undefined, 0.6)),
    ...themes.map((t) => entry(`/themes/${t.slug}`, undefined, 0.5)),
    ...bundles.map((b) => entry(`/bundles/${b.slug}`, undefined, 0.6)),
  ].flatMap((e) => [e, { ...e, url: e.alternates!.languages!.en as string }])
}
