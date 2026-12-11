import { requireAdmin } from '@/lib/admin'
import { SettingsForm } from '@/components/admin/SimpleForms'

export default async function Settings() {
  const { db } = await requireAdmin()
  const [{ data }, { count }] = await Promise.all([
    db.from('store_settings').select('key, value'),
    db.from('subscribers').select('id', { count: 'exact', head: true }).is('unsubscribed_at', null),
  ])
  const v = (k: string) => (data?.find((x) => x.key === k)?.value ?? {}) as Record<string, string>
  return (
    <>
      <h1>Settings</h1>
      <SettingsForm k="public.contact" title="Contact details (shown in the footer and on the contact page)" values={v('public.contact')} fields={[
        ['phone', 'Phone'], ['email', 'Support email'], ['messenger_url', 'Messenger link (https://m.me/yourpage)'], ['facebook_url', 'Facebook page'],
        ['instagram_url', 'Instagram'], ['tiktok_url', 'TikTok'], ['hours_mn', 'Hours (Mongolian)'], ['hours_en', 'Hours (English)'],
      ]} />
      <SettingsForm k="public.bank" title="Bank transfer details (shown to buyers who pick bank transfer)" values={v('public.bank')} fields={[
        ['bank_name', 'Bank'], ['account_name', 'Account name'], ['account_number', 'Account number'], ['iban', 'IBAN'],
      ]} />
      <section className="panel">
        <h2>Newsletter subscribers</h2>
        <p><b>{count ?? 0}</b> people gave their email for the free sample.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="btn blue small" href="/api/admin/subscribers">Download CSV</a>
      </section>
    </>
  )
}
