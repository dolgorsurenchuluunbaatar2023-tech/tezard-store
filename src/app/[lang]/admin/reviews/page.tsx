import { requireAdmin } from '@/lib/admin'
import { formatDateTime } from '@/lib/format'
import { ReviewButtons } from '@/components/admin/SimpleForms'

export default async function Reviews() {
  const { db } = await requireAdmin()
  const { data } = await db.from('reviews').select('id, name, rating, body, status, created_at, product:products(title_mn), order:orders(order_no)').order('created_at', { ascending: false }).limit(200)
  return (
    <>
      <h1>Reviews</h1>
      <p className="muted">Only buyers can write reviews (from their download page). Nothing shows on the store until you approve it.</p>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Review</th><th>Product</th><th>Status</th><th /></tr></thead>
        <tbody>{(data ?? []).map((r) => (
          <tr key={r.id}>
            <td><span style={{ color: 'var(--gold)' }}>{'★'.repeat(r.rating)}</span> <b>{r.name}</b> <span className="small muted">{formatDateTime(r.created_at, 'en')}{r.order ? ` · ${(r.order as unknown as { order_no: string }).order_no}` : ''}</span><br />{r.body}</td>
            <td className="small">{(r.product as unknown as { title_mn: string })?.title_mn}</td>
            <td><span className={`status ${r.status === 'approved' ? 'paid' : r.status === 'pending' ? 'pending' : ''}`}>{r.status}</span></td>
            <td><ReviewButtons id={r.id} /></td>
          </tr>
        ))}</tbody>
      </table></div>
    </>
  )
}
