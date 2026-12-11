'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useCart } from '@/lib/cart-store'
import { localePath, stripLocale, type Locale } from '@/lib/i18n/config'
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from './Icons'

type Labels = { cart: string; account: string; menu: string; close: string; switchLang: string }

type Props = { locale: Locale; labels: Labels; links: { href: string; label: string }[] }

/** Reads the current URL, so it renders inside <Suspense> with HeaderActionsBase as the instant fallback. */
export function HeaderActions(props: Props) {
  return <HeaderActionsBase {...props} pathname={usePathname() || '/'} />
}

export function HeaderActionsBase({ locale, labels, links, pathname }: Props & { pathname: string }) {
  const items = useCart()
  const [openFor, setOpenFor] = useState<string | null>(null)
  const open = openFor === pathname // closes by itself when the page changes
  const setOpen = (fn: (o: boolean) => boolean) => setOpenFor(fn(open) ? pathname : null)
  const other: Locale = locale === 'mn' ? 'en' : 'mn'
  const otherHref = localePath(other, stripLocale(pathname))

  return (
    <>
      <div className="header-actions">
        <Link className="lang" href={otherHref} hrefLang={other} lang={other} aria-label={labels.switchLang}><span className="lang-long">{labels.switchLang}</span><span className="lang-short" aria-hidden="true">{other === 'en' ? 'EN' : 'МН'}</span></Link>
        <Link className="iconbtn" href={localePath(locale, '/account/downloads')} aria-label={labels.account}><UserIcon /></Link>
        <Link className="iconbtn" href={localePath(locale, '/cart')} aria-label={`${labels.cart} (${items.length})`}>
          <CartIcon />
          {items.length > 0 && <span className="badge">{items.length}</span>}
        </Link>
        <button className="iconbtn menu-toggle" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? labels.close : labels.menu} onClick={() => setOpen((o) => !o)}>
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav wrap" style={{ gridColumn: '1 / -1', width: '100%' }} aria-label={labels.menu}>
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
      )}
    </>
  )
}
