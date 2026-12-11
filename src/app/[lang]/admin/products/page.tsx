import Link from 'next/link'
import Image from 'next/image'
import { requireAdmin } from '@/lib/admin'
import { formatMNT } from '@/lib/format'
import { mediaUrl } from '@/lib/media'

export default async function Products() {
  const { db } = await requireAdmin()
  const { data } = await db.from('products').select('id, slug, title_mn, price_mnt, status, is_bestseller, is_free_sample, images:product_images(path, kind, position), files:product_files(id)').order('created_at', { ascending: false })
  return (
    <>
      <div className="toolbar"><h1 style={{ margin: 0, flex: 1 }}>Products</h1><Link className="btn" href="/admin/products/new">+ Add product</Link></div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th /><th>Title</th><th className="num">Price</th><th>Status</th><th>PDFs</th></tr></thead>
        <tbody>{(data ?? []).map((p) => {
          const img = (p.images as { path: string; kind: string; position: number }[]).filter((i) => i.kind === 'gallery').sort((a, b) => a.position - b.position)[0]
          return (
            <tr key={p.id}>
              <td style={{ width: 56 }}>{img && <Image src={mediaUrl(img.path)} alt="" width={44} height={44} style={{ borderRadius: 8 }} />}</td>
              <td><Link href={`/admin/products/${p.id}`}><b>{p.title_mn}</b></Link><br /><span className="small muted">/{p.slug}{p.is_bestseller ? ' · bestseller' : ''}{p.is_free_sample ? ' · free sample' : ''}</span></td>
              <td className="num">{formatMNT(p.price_mnt)}</td>
              <td><span className={`status ${p.status === 'published' ? 'paid' : 'pending'}`}>{p.status}</span></td>
              <td>{(p.files as unknown[]).length || <span className="status held">none</span>}</td>
            </tr>
          )
        })}</tbody>
      </table></div>
    </>
  )
}
