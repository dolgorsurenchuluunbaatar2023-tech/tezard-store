import { requireAdmin } from '@/lib/admin'
import { formatMNT } from '@/lib/format'
import { DiscountForm, Toggle } from '@/components/admin/SimpleForms'

export default async function Discounts() {
  const { db } = await requireAdmin()
  const { data } = await db.from('discount_codes').select('*').order('created_at', { ascending: false })
  return (
    <>
      <h1>Discount codes</h1>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Code</th><th>Discount</th><th>Used</th><th>Dates</th><th>Status</th><th /></tr></thead>
        <tbody>{(data ?? []).map((d) => (
          <tr key={d.id}>
            <td><b>{d.code}</b></td>
            <td>{d.kind === 'percent' ? `${d.value}%` : formatMNT(d.value)}{d.min_subtotal_mnt ? <span className="small muted"> · min {formatMNT(d.min_subtotal_mnt)}</span> : null}</td>
            <td>{d.used_count}{d.max_uses ? ` / ${d.max_uses}` : ''}</td>
            <td className="small">{d.starts_at?.slice(0, 10) ?? '—'} → {d.ends_at?.slice(0, 10) ?? '—'}</td>
            <td><span className={`status ${d.active ? 'paid' : ''}`}>{d.active ? 'on' : 'off'}</span></td>
            <td><Toggle id={d.id} active={d.active} kind="discount" /></td>
          </tr>
        ))}</tbody>
      </table></div>
      <DiscountForm />
    </>
  )
}
