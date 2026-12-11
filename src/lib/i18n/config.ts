export const locales = ['mn', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'mn'

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v)

/** Builds a public URL path for a locale. Mongolian lives at the root, English under /en. */
export function localePath(locale: Locale, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (locale === 'mn') return clean
  return clean === '/' ? '/en' : `/en${clean}`
}

/** Strips a leading /en from a pathname so it can be rebuilt for the other locale. */
export function stripLocale(pathname: string): string {
  if (pathname === '/en') return '/'
  if (pathname.startsWith('/en/')) return pathname.slice(3)
  return pathname || '/'
}
