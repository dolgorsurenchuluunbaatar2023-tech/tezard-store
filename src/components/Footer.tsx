import Link from 'next/link'
import { getContact } from '@/lib/catalog'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n/mn'
import { MessengerIcon } from './Icons'

export async function Footer({ locale, t }: { locale: Locale; t: Dict }) {
  const c = await getContact()
  const L = (p: string) => localePath(locale, p)
  return (
    <>
      <footer className="site-footer">
        <div className="hee cream" aria-hidden="true" />
        <div className="wrap cols">
          <div>
            <p style={{ fontWeight: 900, fontSize: 22, color: '#fff', margin: '0 0 4px' }}>Tezard.OS</p>
            <p>{t.footer.tagline}</p>
            <p className="small">
              <a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a><br />
              <a href={`mailto:${c.email}`}>{c.email}</a><br />
              {locale === 'mn' ? c.hours_mn : c.hours_en}
            </p>
            <p className="small" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <a href={c.facebook_url} rel="noopener">Facebook</a>
              <a href={c.instagram_url} rel="noopener">Instagram</a>
              <a href={c.tiktok_url} rel="noopener">TikTok</a>
            </p>
          </div>
          <div>
            <h3>{t.footer.shop}</h3>
            <ul>
              <li><Link href={L('/products')}>{t.nav.shop}</Link></li>
              <li><Link href={L('/bundles')}>{t.nav.bundles}</Link></li>
              <li><Link href={L('/free-sample')}>{t.nav.freeSample}</Link></li>
              <li><Link href={L('/account/downloads')}>{t.nav.account}</Link></li>
            </ul>
          </div>
          <div>
            <h3>{t.footer.help}</h3>
            <ul>
              <li><Link href={L('/faq')}>{t.nav.faq}</Link></li>
              <li><Link href={L('/how-to-print')}>{t.footer.howToPrint}</Link></li>
              <li><Link href={L('/contact')}>{t.footer.contact}</Link></li>
            </ul>
          </div>
          <div>
            <h3>{t.footer.legal}</h3>
            <ul>
              <li><Link href={L('/refund-policy')}>{t.footer.refund}</Link></li>
              <li><Link href={L('/terms')}>{t.footer.terms}</Link></li>
              <li><Link href={L('/privacy')}>{t.footer.privacy}</Link></li>
            </ul>
          </div>
        </div>
        <div className="wrap bottom">© Tezard.OS. {t.footer.rights}</div>
      </footer>
      {c.messenger_url && (
        <a className="chat-btn" href={c.messenger_url} target="_blank" rel="noopener" aria-label={t.chat} title={t.chat}>
          <MessengerIcon />
        </a>
      )}
    </>
  )
}
