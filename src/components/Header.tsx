import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n/mn'
import { Logo } from './Icons'
import { Suspense } from 'react'
import { HeaderActions, HeaderActionsBase } from './HeaderClient'

export function Header({ locale, t }: { locale: Locale; t: Dict }) {
  const links = [
    { href: localePath(locale, '/products'), label: t.nav.shop },
    { href: localePath(locale, '/bundles'), label: t.nav.bundles },
    { href: localePath(locale, '/free-sample'), label: t.nav.freeSample },
    { href: localePath(locale, '/faq'), label: t.nav.faq },
  ]
  const labels = { cart: t.nav.cart, account: t.nav.account, menu: t.nav.menu, close: t.nav.close, switchLang: t.nav.switchLang }
  return (
    <header className="site-header">
      <a className="skip" href="#main">{t.nav.skip}</a>
      <div className="wrap bar" style={{ flexWrap: 'wrap' }}>
        <Link className="logo" href={localePath(locale, '/')} aria-label="Tezard.OS">
          <Logo /> <span>Tezard<b>.</b>OS</span>
        </Link>
        <nav className="nav" aria-label={t.nav.menu}>
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
        <Suspense fallback={<HeaderActionsBase locale={locale} links={links} labels={labels} pathname="/" />}>
          <HeaderActions locale={locale} links={links} labels={labels} />
        </Suspense>
      </div>
    </header>
  )
}
