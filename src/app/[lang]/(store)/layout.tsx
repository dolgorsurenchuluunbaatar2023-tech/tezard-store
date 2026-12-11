import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getDict, getLocale } from '@/lib/i18n'
import { UtmCapture } from '@/components/UtmCapture'

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <>
      <Header locale={locale} t={t} />
      <main id="main">{children}</main>
      <Footer locale={locale} t={t} />
      <UtmCapture />
    </>
  )
}
