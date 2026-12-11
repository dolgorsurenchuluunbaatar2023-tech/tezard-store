import Link from 'next/link'
import { requireAdmin } from '@/lib/admin'
import { formatMNT } from '@/lib/format'

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString()

export default async function Dashboard() {
  const { db } = await requireAdmin()
  const since30 = daysAgo(30)
  const [{ data: days }, { data: top }, created, paid, { count: waiting }, { count: held }] = await Promise.all([
    db.rpc('sales_by_day', { p_days: 30 }),
    db.rpc('top_products', { p_days: 30 }),
    db.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', since30).neq('payment_method', 'free'),
    db.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', since30).eq('status', 'paid').neq('payment_method', 'free'),
    db.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'awaiting_transfer'),
    db.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'held'),
  ])
  const rows = (days ?? []) as { day: string; orders: number; revenue: number }[]
  const sum = (n: number) => rows.slice(-n).reduce((s, r) => s + Number(r.revenue), 0)
  const max = Math.max(1, ...rows.map((r) => Number(r.revenue)))
  const conv = created.count ? Math.round(((paid.count ?? 0) / created.count) * 100) : 0
  const umami = process.env.NEXT_PUBLIC_UMAMI_SHARE_URL

  return (
    <>
      <h1>Dashboard</h1>
      {(waiting ?? 0) > 0 && <p className="note"><b>{waiting}</b> bank transfer{waiting === 1 ? '' : 's'} waiting for you. <Link href="/admin/orders?status=awaiting_transfer">Check them →</Link></p>}
      {(held ?? 0) > 0 && <p className="note red"><b>{held}</b> order{held === 1 ? '' : 's'} held: amount paid didn’t match. <Link href="/admin/orders?status=held">Review →</Link></p>}
      <div className="cards">
        <div className="stat"><b>{formatMNT(sum(1))}</b><span>Today</span></div>
        <div className="stat"><b>{formatMNT(sum(7))}</b><span>Last 7 days</span></div>
        <div className="stat"><b>{formatMNT(sum(30))}</b><span>Last 30 days</span></div>
        <div className="stat"><b>{conv}%</b><span>Checkout conversion (paid ÷ started, 30 days)</span></div>
      </div>

      <section className="panel">
        <h2>Revenue by day</h2>
        <div className="bars">
          {rows.slice().reverse().map((r) => (
            <div className="r" key={r.day}>
              <span>{r.day.slice(5)}</span>
              <div><div className="b" style={{ width: `${(Number(r.revenue) / max) * 100}%` }} /></div>
              <span className="v">{formatMNT(Number(r.revenue))} · {r.orders}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Top products (30 days)</h2>
        {(top ?? []).length === 0 ? <p className="muted">No sales yet.</p> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Product</th><th className="num">Sold</th><th className="num">Revenue</th></tr></thead>
            <tbody>{(top as { product_id: string; title: string; sold: number; revenue: number }[]).map((p) => (
              <tr key={p.product_id}><td><Link href={`/admin/products/${p.product_id}`}>{p.title}</Link></td><td className="num">{p.sold}</td><td className="num">{formatMNT(Number(p.revenue))}</td></tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
      <p className="muted small">Visitor numbers and visitor-to-buyer conversion live in Umami{umami ? <>: <a href={umami} target="_blank" rel="noopener">open analytics</a></> : ' (add NEXT_PUBLIC_UMAMI_SHARE_URL to link it here)'}.</p>
    </>
  )
}
