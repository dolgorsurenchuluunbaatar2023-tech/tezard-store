import { requireAdmin } from '@/lib/admin'
import { formatMNT } from '@/lib/format'
import { BundleForm, Toggle } from '@/components/admin/SimpleForms'

export default async function Bundles() {
  const { db } = await requireAdmin()
  const [{ data: bundles }, { data: products }] = await Promise.all([
    db.from('bundles').select('*, bundle_items(product:products(title_mn))').order('created_at', { ascending: false }),
    db.from('products').select('id, title_mn').eq('is_free_sample', false).order('title_mn'),
  ])
  return (
    <>
      <h1>Bundles</h1>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Bundle</th><th>Rule</th><th>Products</th><th>Status</th><th /></tr></thead>
        <tbody>{(bundles ?? []).map((b) => (
          <tr key={b.id}>
            <td><b>{b.title_mn}</b><br /><span className="small muted">/bundles/{b.slug}</span></td>
            <td>{b.rule === 'buy_x_pay_y' ? `Buy ${b.buy_qty}, pay ${b.pay_qty}` : `All for ${formatMNT(b.price_mnt)}`}</td>
            <td className="small">{(b.bundle_items as { product: { title_mn: string } }[]).map((i) => i.product?.title_mn).join(', ')}</td>
            <td><span className={`status ${b.active ? 'paid' : ''}`}>{b.active ? 'on' : 'off'}</span></td>
            <td><Toggle id={b.id} active={b.active} kind="bundle" /></td>
          </tr>
        ))}</tbody>
      </table></div>
      <BundleForm products={(products ?? []).map((p) => ({ id: p.id, title: p.title_mn }))} />
    </>
  )
}
