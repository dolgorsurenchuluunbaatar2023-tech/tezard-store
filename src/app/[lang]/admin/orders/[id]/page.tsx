import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { formatDateTime, formatMNT } from '@/lib/format'
import { OrderActions } from '@/components/admin/OrderActions'

export default async function OrderDetail({ params }: PageProps<'/[lang]/admin/orders/[id]'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const { db } = await requireAdmin()
  const [{ data: o }, { data: items }, { data: pays }] = await Promise.all([
    db.from('orders').select('*, discount:discount_codes(code)').eq('id', id).maybeSingle(),
    db.from('order_items').select('id, title_snapshot, unit_price_mnt, line_total_mnt, grants:download_grants(id, expires_at, download_count, max_downloads, created_at)').eq('order_id', id),
    db.from('payments').select('provider, provider_ref, amount_mnt, status, confirmed_by, created_at').eq('order_id', id).order('created_at'),
  ])
  if (!o) notFound()
  return (
    <>
      <h1>{o.order_no} <span className={`status ${o.status}`} style={{ fontSize: 15, verticalAlign: 'middle' }}>{o.status.replace('_', ' ')}</span></h1>
      <div className="cards">
        <div className="stat"><b>{formatMNT(o.total_mnt)}</b><span>Total{o.discount_mnt ? ` (saved ${formatMNT(o.discount_mnt)}${o.discount ? `, code ${(o.discount as { code: string }).code}` : ''})` : ''}</span></div>
        <div className="stat"><b style={{ fontSize: 17, overflowWrap: 'anywhere' }}>{o.email}</b><span>{o.phone || 'no phone'} · {o.locale.toUpperCase()}</span></div>
        <div className="stat"><b style={{ fontSize: 17 }}>{o.payment_method.replace('_', ' ')}</b><span>Created {formatDateTime(o.created_at, 'en')}{o.paid_at ? ` · paid ${formatDateTime(o.paid_at, 'en')}` : ''}</span></div>
      </div>
      <OrderActions id={o.id} status={o.status} />
      <section className="panel"><h2>Items and downloads</h2>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Product</th><th className="num">Price</th><th>Downloads used</th></tr></thead>
          <tbody>{(items ?? []).map((i) => {
            const g = (i.grants as { download_count: number; max_downloads: number; expires_at: string }[])
            return (
              <tr key={i.id}><td>{i.title_snapshot}</td><td className="num">{formatMNT(i.line_total_mnt)}{i.line_total_mnt !== i.unit_price_mnt ? <s className="small muted"> {formatMNT(i.unit_price_mnt)}</s> : null}</td>
                <td>{g.length ? g.map((x, k) => <span key={k} className="small">{x.download_count}/{x.max_downloads} until {formatDateTime(x.expires_at, 'en')}<br /></span>) : <span className="muted small">—</span>}</td></tr>
            )
          })}</tbody>
        </table></div>
      </section>
      <section className="panel"><h2>Payments</h2>
        {(pays ?? []).length === 0 ? <p className="muted">None yet.</p> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Provider</th><th>Reference</th><th className="num">Amount</th><th>Status</th><th>Confirmed by</th></tr></thead>
            <tbody>{pays!.map((p, k) => <tr key={k}><td>{p.provider}</td><td className="small" style={{ overflowWrap: 'anywhere' }}>{p.provider_ref ?? '—'}</td><td className="num">{formatMNT(p.amount_mnt)}</td><td>{p.status}</td><td>{p.confirmed_by ?? '—'}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
    </>
  )
}
