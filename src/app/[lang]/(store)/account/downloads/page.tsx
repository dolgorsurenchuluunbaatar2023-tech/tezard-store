import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getDict, getLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { getUser } from '@/lib/supabase/server'
import { getLibrary } from '@/lib/library'
import { formatDate } from '@/lib/format'
import { hasSupabase } from '@/lib/env'
import { signOut } from '@/lib/actions'
import type { Dict } from '@/lib/i18n/mn'

export async function generateMetadata(): Promise<Metadata> {
  const t = getDict(await getLocale())
  return { title: t.account.library, robots: { index: false, follow: false } }
}

export default async function Downloads() {
  const locale = await getLocale()
  const t = getDict(locale)
  return (
    <div className="narrow">
      <h1>{t.account.library}</h1>
      <p>{t.account.libraryLead}</p>
      <Suspense fallback={<p className="muted">{t.common.loading}</p>}><Library locale={locale} t={t} /></Suspense>
    </div>
  )
}

async function Library({ locale, t }: { locale: Locale; t: Dict }) {
  if (!hasSupabase()) return <p className="note">Supabase is not configured yet (see README).</p>
  const user = await getUser()
  if (!user) redirect(`${localePath(locale, '/account/sign-in')}?next=${encodeURIComponent(localePath(locale, '/account/downloads'))}`)
  const { items } = await getLibrary()
  return (
    <>
      <p className="small muted">{user.email} · <Link href={localePath(locale, '/account/orders')}>{t.account.orders}</Link></p>
      {items.length === 0 && <p className="panel">{t.account.empty} <Link href={localePath(locale, '/products')}>{t.cart.browse}</Link></p>}
      {items.map((i) => (
        <section key={i.orderItemId} style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 19, marginBottom: 2 }}>{i.title}</h2>
          <p className="small muted" style={{ margin: 0 }}>{t.account.boughtOn} {formatDate(i.boughtAt, locale)} · {i.orderNo}</p>
          {i.files.map((f) => (
            <div className="file" key={f.id}>
              <div className="ic">PDF</div>
              <div className="nm">{f.name}</div>
              <a className="btn blue small" href={`/api/library/${i.orderItemId}/${f.id}`} rel="nofollow">{t.account.download}</a>
            </div>
          ))}
        </section>
      ))}
      <form action={signOut.bind(null, locale)} style={{ marginTop: 28 }}><button className="btn ghost small">{t.account.signOut}</button></form>
    </>
  )
}
