import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { adminStatus } from '@/lib/admin'
import { hasSupabase } from '@/lib/env'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

const links = [
  ['/admin', 'Dashboard'], ['/admin/orders', 'Orders'], ['/admin/products', 'Products'], ['/admin/bundles', 'Bundles'],
  ['/admin/discounts', 'Discount codes'], ['/admin/reviews', 'Reviews'], ['/admin/settings', 'Settings'], ['/', '← View store'],
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <nav className="admin-nav" aria-label="Admin">
        <span style={{ fontWeight: 900, fontSize: 18, padding: '8px 12px', whiteSpace: 'nowrap' }}>Tezard.OS admin</span>
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <main className="admin-main" id="main">
        <Suspense fallback={<p className="muted">Loading…</p>}>
          <Guard>{children}</Guard>
        </Suspense>
      </main>
    </div>
  )
}

async function Guard({ children }: { children: React.ReactNode }) {
  if (!hasSupabase()) return <p className="note">Connect Supabase first (see README, step 2).</p>
  const s = await adminStatus()
  if (s === 'signed-out') redirect('/account/sign-in?next=%2Fadmin')
  if (s === 'not-admin') return <p className="note red">This account is not an admin. See README → “Make yourself admin”.</p>
  return <>{children}</>
}
