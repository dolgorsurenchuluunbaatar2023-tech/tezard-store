import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { getUser } from '@/lib/supabase/server'
import { getLibrary } from '@/lib/library'
import { formatDate, formatMNT } from '@/lib/format'
import { hasSupabase } from '@/lib/env'
import type { Dict } from '@/lib/i18n/mn'

export async function generateMetadata(): Promise<Metadata> {
  const t = getDict(await getLocale())
  return { title: t.account.orders, robots: { index: false, follow: false } }
}

export default async function Orders() {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow">
      <h1>{t.account.orders}</h1>
      <Suspense fallback={<p className="muted">{t.common.loading}</p>}><List locale={locale} t={t} /></Suspense>
    </div>
  )
}

async function List({ locale, t }: { locale: Locale; t: Dict }) {
  if (!hasSupabase()) return <p className="note">Supabase is not configured yet (see README).</p>
  const user = await getUser()
  if (!user) redirect(`${localePath(locale, '/account/sign-in')}?next=${encodeURIComponent(localePath(locale, '/account/orders'))}`)
  const { orders } = await getLibrary()
  if (orders.length === 0) return <p className="panel">{t.account.empty}</p>
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr><th>{t.download.order}</th><th>{t.account.boughtOn}</th><th>{t.cart.total}</th><th /></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><b>{o.order_no}</b></td>
              <td className="nowrap">{formatDate(o.created_at, locale)}</td>
              <td className="num">{formatMNT(o.total_mnt)}</td>
              <td><span className={`status ${o.status}`}>{t.account.status[o.status] ?? o.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ padding: 12, margin: 0 }}><Link href={localePath(locale, '/account/downloads')}>← {t.account.library}</Link></p>
    </div>
  )
}
