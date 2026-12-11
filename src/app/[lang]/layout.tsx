import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import { Analytics } from '@/components/Analytics'
import { getDict, getLocale } from '@/lib/i18n'
import { locales } from '@/lib/i18n/config'
import { siteUrl } from '@/lib/seo'
import '../globals.css'

// Rounded, friendly, and covers Mongolian Cyrillic (Ө, Ү live in cyrillic-ext)
const nunito = Nunito({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], variable: '--font-nunito', display: 'swap' })

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata(): Promise<Metadata> {
  const t = getDict(await getLocale())
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.homeTitle, template: '%s · Tezard.OS' },
    description: t.meta.homeDesc,
    applicationName: 'Tezard.OS',
    formatDetection: { telephone: false },
    other: process.env.FACEBOOK_DOMAIN_VERIFICATION ? { 'facebook-domain-verification': process.env.FACEBOOK_DOMAIN_VERIFICATION } : {},
  }
}

export const viewport: Viewport = { themeColor: '#123f97', width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const locale = await getLocale()
  return (
    <html lang={locale} className={nunito.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
