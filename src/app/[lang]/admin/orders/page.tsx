import Link from 'next/link'
import { requireAdmin } from '@/lib/admin'
import { formatDateTime, formatMNT } from '@/lib/format'

const STATUSES = ['', 'awaiting_transfer', 'pending', 'paid', 'held', 'expired', 'refunded', 'cancelled']

export default async function Orders({ searchParams }: PageProps<'/[lang]/admin/orders'>) {
  const sp = await searchParams
  const status = typeof sp.status === 'string' && STATUSES.includes(sp.status) ? sp.status : ''
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : ''
  const { db } = await requireAdmin()
  let query = db.from('orders').select('id, order_no, email, phone, total_mnt, status, payment_method, created_at, utm_source').order('created_at', { ascending: false }).limit(200)
  if (status) query = query.eq('status', status)
  if (q) query = q.toUpperCase().startsWith('TZ-') ? query.eq('order_no', q.toUpperCase()) : query.or(`email.ilike.%${q.replace(/[%,()]/g, '')}%,phone.ilike.%${q.replace(/[%,()]/g, '')}%`)
  const { data } = await query
  return (
    <>
      <h1>Orders</h1>
      <form className="toolbar" method="get">
        <input className="input" name="q" defaultValue={q} placeholder="TZ-1042, email or phone" style={{ maxWidth: 280 }} />
        <select className="input" name="status" defaultValue={status} style={{ width: 'auto' }}>
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <button className="btn blue small">Filter</button>
      </form>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Order</th><th>Customer</th><th className="num">Total</th><th>Status</th><th>Method</th><th>Created</th></tr></thead>
        <tbody>{(data ?? []).map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`}><b>{o.order_no}</b></Link></td>
            <td>{o.email}<br /><span className="small muted">{o.phone}{o.utm_source ? ` · from ${o.utm_source}` : ''}</span></td>
            <td className="num">{formatMNT(o.total_mnt)}</td>
            <td><span className={`status ${o.status}`}>{o.status.replace('_', ' ')}</span></td>
            <td>{o.payment_method.replace('_', ' ')}</td>
            <td className="nowrap">{formatDateTime(o.created_at, 'en')}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {(data ?? []).length === 0 && <p className="muted">No orders found.</p>}
    </>
  )
}
